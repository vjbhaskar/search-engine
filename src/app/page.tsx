"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SearchField from "@/components/SearchField";
import SidebarFilter from "@/components/SidebarFilter";
import ResultsGrid from "@/components/ResultsGrid";
import Pagination from "@/components/Pagination";
import { PreProcessedData } from "@/lib/types";
import MetricsModal from "@/components/MetricsModal";

const SearchDashboard = () => {
  const searchParams = useSearchParams();

  const [data, setData] = useState<{
    items: PreProcessedData[];
    total: number;
    totalPages: number;
    page: number;
  }>({
    items: [],
    total: 0,
    totalPages: 0,
    page: 1,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?${searchParams.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch data");

        const json = await res.json();
        setData(json);
      } catch (error) {
        console.error("Error fetching search results:", error);
        setData({ items: [], total: 0, totalPages: 0, page: 1 });
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight text-blue-900">
            IMAGO
          </h1>
          <MetricsModal />
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 md:flex-row">
        <aside className="w-full shrink-0 md:w-64">
          <div className="sticky top-8">
            <SidebarFilter />
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="w-full">
            <SearchField />
          </div>

          <div className="text-sm font-medium text-gray-500">
            {!isLoading && (
              <p>
                Showing{" "}
                <span className="font-bold text-gray-900">
                  {data.items.length}
                </span>{" "}
                results out of{" "}
                <span className="font-bold text-gray-900">{data.total}</span>{" "}
                total
              </p>
            )}
            {isLoading && <p>Searching database...</p>}
          </div>

          <ResultsGrid items={data.items} isLoading={isLoading} />

          <div className="mt-4 pb-12">
            <Pagination totalPages={data.totalPages} />
          </div>
        </section>
      </main>
    </div>
  );
};

const Page = () => {
  return (
    <Suspense
      fallback={<div className="p-8 text-center">Loading Application...</div>}
    >
      <SearchDashboard />
    </Suspense>
  );
};
export default Page;
