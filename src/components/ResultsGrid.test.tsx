import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ResultsList from "./ResultsGrid";
import { PreProcessedData } from "@/lib/types";

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: { alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className }: { className?: string }) => (
    <div data-testid="skeleton" className={className} />
  ),
}));

const mockItems: PreProcessedData[] = [
  {
    bildnummer: "59987730",
    suchtext: "J.Morris Manchester Utd inside right 7th January 1948",
    fotografen: "IMAGO / United Archives International",
    datum: "07.01.1948",
    hoehe: "2460",
    breite: "3643",
    parsedDate: -693878400000,
    restrictions: ["PUBLICATIONxINxGERxSUIxAUTxONLY"],
  },
  {
    bildnummer: "56821849",
    suchtext: "Michael Jackson Pop Star USA Studio",
    fotografen: "IMAGO / teutopress",
    datum: "01.11.1995",
    hoehe: "948",
    breite: "1440",
    parsedDate: 814176000000,
    restrictions: [],
  },
];

describe("ResultsList — loading state", () => {
  it("should render 5 skeleton cards when isLoading is true", () => {
    render(<ResultsList items={[]} isLoading={true} />);
    const skeletons = screen.getAllByTestId("skeleton");
    expect(skeletons.length).toBeGreaterThanOrEqual(5);
  });

  it("should not render any result cards when loading", () => {
    render(<ResultsList items={mockItems} isLoading={true} />);
    expect(screen.queryByText("Bildnummer: 59987730")).not.toBeInTheDocument();
  });

  it("should not show empty state when loading", () => {
    render(<ResultsList items={[]} isLoading={true} />);
    expect(screen.queryByText(/no results found/i)).not.toBeInTheDocument();
  });
});

describe("ResultsList — empty state", () => {
  it("should show empty state message when items is empty", () => {
    render(<ResultsList items={[]} isLoading={false} />);
    expect(screen.getByText(/no results found/i)).toBeInTheDocument();
  });

  it("should show empty state when items is undefined-like (null guard)", () => {
    // @ts-expect-error testing null guard
    render(<ResultsList items={null} isLoading={false} />);
    expect(screen.getByText(/no results found/i)).toBeInTheDocument();
  });

  it("should not render skeletons in empty state", () => {
    render(<ResultsList items={[]} isLoading={false} />);
    expect(screen.queryByTestId("skeleton")).not.toBeInTheDocument();
  });
});

describe("ResultsList — data state", () => {
  it("should render correct number of result cards", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(screen.getAllByText(/bildnummer:/i).length).toBe(2);
  });

  it("should display bildnummer for each item", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(screen.getByText("Bildnummer: 59987730")).toBeInTheDocument();
    expect(screen.getByText("Bildnummer: 56821849")).toBeInTheDocument();
  });

  it("should display fotografen for each item", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(
      screen.getByText("IMAGO / United Archives International"),
    ).toBeInTheDocument();
    expect(screen.getByText("IMAGO / teutopress")).toBeInTheDocument();
  });

  it("should display datum for each item", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(screen.getByText("07.01.1948")).toBeInTheDocument();
    expect(screen.getByText("01.11.1995")).toBeInTheDocument();
  });

  it("should display suchtext snippet for each item", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(
      screen.getByText(/J.Morris Manchester Utd inside right/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Michael Jackson Pop Star USA Studio/i),
    ).toBeInTheDocument();
  });

  it("should render an image for each item", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    const images = screen.getAllByRole("img");
    expect(images.length).toBe(2);
  });

  it("should use bildnummer as image alt fallback", () => {
    render(<ResultsList items={mockItems} isLoading={false} />);
    expect(
      screen.getByAltText(
        "J.Morris Manchester Utd inside right 7th January 1948",
      ),
    ).toBeInTheDocument();
  });
});

describe("ResultsList — restrictions", () => {
  it("should render restriction pill when restrictions exist", () => {
    render(<ResultsList items={[mockItems[0]]} isLoading={false} />);
    expect(
      screen.getByText("PUBLICATIONxINxGERxSUIxAUTxONLY"),
    ).toBeInTheDocument();
  });

  it("should render Standard License badge when restrictions are empty", () => {
    render(<ResultsList items={[mockItems[1]]} isLoading={false} />);
    expect(screen.getByText("Standard License")).toBeInTheDocument();
  });

  it("should not show Standard License when restrictions exist", () => {
    render(<ResultsList items={[mockItems[0]]} isLoading={false} />);
    expect(screen.queryByText("Standard License")).not.toBeInTheDocument();
  });

  it("should render multiple restriction pills", () => {
    const itemWithMultipleRestrictions: PreProcessedData = {
      ...mockItems[0],
      restrictions: [
        "PUBLICATIONxINxGERxSUIxAUTxONLY",
        "PUBLICATIONxINxUSAxONLY",
      ],
    };
    render(
      <ResultsList items={[itemWithMultipleRestrictions]} isLoading={false} />,
    );
    expect(
      screen.getByText("PUBLICATIONxINxGERxSUIxAUTxONLY"),
    ).toBeInTheDocument();
    expect(screen.getByText("PUBLICATIONxINxUSAxONLY")).toBeInTheDocument();
  });
});
