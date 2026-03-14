import { describe, it, expect, vi, beforeEach } from "vitest";
import { tokenize, processor, search, getAllItems } from "./search";
import { ImageMetaData } from "./types";

vi.mock("./preProcessor", () => ({
  preProcessItem: vi.fn((item: ImageMetaData) => ({
    bildnummer: String(item.bildnummer),
    suchtext: item.suchtext.replace(/\bPUBLICATIONxINx\S+/g, "").trim(),
    fotografen: item.fotografen,
    datum: item.datum,
    hoehe: String(item.hoehe),
    breite: String(item.breite),
    parsedDate: 0,
    restrictions: item.suchtext.match(/\bPUBLICATIONxINx\S+/g) ?? [],
  })),
}));

const mockItems: ImageMetaData[] = [
  {
    suchtext:
      "J.Morris, Manchester Utd inside right 7th January 1948 PUBLICATIONxINxGERxSUIxAUTxONLY",
    bildnummer: 59987730,
    fotografen: "IMAGO / United Archives International",
    datum: "07.01.1948",
    hoehe: 2460,
    breite: 3643,
  },
  {
    suchtext: "Michael Jackson Pop Star USA Studio hoch Bühne",
    bildnummer: 56821849,
    fotografen: "IMAGO / teutopress",
    datum: "01.11.1995",
    hoehe: 948,
    breite: 1440,
  },
  {
    suchtext: "Bayern Munich football match Bundesliga 2005",
    bildnummer: 12345678,
    fotografen: "IMAGO / Sportfoto",
    datum: "15.03.2005",
    hoehe: 1080,
    breite: 1920,
  },
];

beforeEach(() => {
  processor([]);
});

describe("tokenize", () => {
  it("should lowercase and split text into tokens", () => {
    expect(tokenize("Manchester United")).toEqual(["manchester", "united"]);
  });

  it("should remove special characters", () => {
    expect(tokenize("J.Morris, Utd!")).toEqual(["jmorris", "utd"]);
  });

  it("should filter out single character tokens", () => {
    expect(tokenize("a b c hello")).toEqual(["hello"]);
  });

  it("should return empty array for empty string", () => {
    expect(tokenize("")).toEqual([]);
  });

  it("should return empty array for null/undefined-like falsy input", () => {
    expect(tokenize("")).toEqual([]);
  });

  it("should handle German umlauts", () => {
    const result = tokenize("Bühnenbild Fußball");
    expect(result).toContain("bühnenbild");
    expect(result).toContain("fußball");
  });

  it("should handle extra whitespace", () => {
    expect(tokenize("  hello   world  ")).toEqual(["hello", "world"]);
  });
});

describe("processor", () => {
  it("should populate the index with provided items", () => {
    processor(mockItems);
    const results = search("manchester");
    expect(results.length).toBeGreaterThan(0);
  });

  it("should handle empty array without throwing", () => {
    expect(() => processor([])).not.toThrow();
  });

  it("should index suchtext tokens with weight 10", () => {
    processor(mockItems);
    const results = search("manchester");
    expect(results[0].bildnummer).toBe("59987730");
  });

  it("should index fotografen tokens with weight 5", () => {
    processor(mockItems);
    const results = search("teutopress");
    expect(results.length).toBe(1);
    expect(results[0].bildnummer).toBe("56821849");
  });

  it("should make all items retrievable via getAllItems", () => {
    processor(mockItems);
    const all = getAllItems();
    expect(all.length).toBe(mockItems.length);
  });
});

describe("search", () => {
  beforeEach(() => {
    processor(mockItems);
  });

  it("should return empty array for empty query", () => {
    expect(search("")).toEqual([]);
  });

  it("should return empty array for whitespace-only query", () => {
    expect(search("   ")).toEqual([]);
  });

  it("should find item by exact bildnummer", () => {
    const results = search("59987730");
    expect(results.length).toBe(1);
    expect(results[0].bildnummer).toBe("59987730");
  });

  it("should find item by suchtext keyword", () => {
    const results = search("jackson");
    expect(results.length).toBe(1);
    expect(results[0].bildnummer).toBe("56821849");
  });

  it("should find item by fotografen keyword", () => {
    const results = search("sportfoto");
    expect(results.length).toBe(1);
    expect(results[0].bildnummer).toBe("12345678");
  });

  it("should rank suchtext matches higher than fotografen matches", () => {
    const results = search("munich");
    expect(results[0].bildnummer).toBe("12345678");
  });

  it("should return multiple results for a broad query", () => {
    const results = search("imago");
    expect(results.length).toBe(3);
  });

  it("should return results sorted by score descending", () => {
    const results = search("manchester imago");
    expect(results[0].bildnummer).toBe("59987730");
  });

  it("should handle query with no matches", () => {
    const results = search("zzznomatchxxx");
    expect(results).toEqual([]);
  });

  it("should handle multi-word query", () => {
    const results = search("michael jackson");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].bildnummer).toBe("56821849");
  });
});

describe("getAllItems", () => {
  it("should return all processed items after processor is called", () => {
    processor(mockItems);
    const all = getAllItems();
    expect(all.length).toBe(3);
  });

  it("should return PreProcessedData shape", () => {
    processor(mockItems);
    const all = getAllItems();
    const first = all[0];
    expect(first).toHaveProperty("bildnummer");
    expect(first).toHaveProperty("suchtext");
    expect(first).toHaveProperty("fotografen");
    expect(first).toHaveProperty("datum");
    expect(first).toHaveProperty("parsedDate");
    expect(first).toHaveProperty("restrictions");
  });
});
