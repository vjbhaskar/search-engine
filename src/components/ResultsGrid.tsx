"use client";

import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { PreProcessedData } from "@/lib/types";

interface ResultsListProps {
  items: PreProcessedData[];
  isLoading: boolean;
}

const ResultsList = ({ items, isLoading }: ResultsListProps) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col sm:flex-row gap-4 rounded-xl border bg-white p-4 shadow-sm"
          >
            <Skeleton className="h-[200px] w-full shrink-0 rounded-lg sm:h-[200px] sm:w-[300px]" />
            <div className="flex flex-1 flex-col py-2">
              <div className="space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
              <Skeleton className="mt-auto h-6 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed bg-gray-50/50 text-gray-500">
        No results found. Try adjusting your search or filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <div
          key={item.bildnummer}
          className="group flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-all hover:shadow-md sm:flex-row"
        >
          <div className="relative h-[200px] w-full shrink-0 overflow-hidden bg-gray-100 sm:h-auto sm:w-[300px]">
            <Image
              src={`https://picsum.photos/seed/${item.bildnummer}/400/300`}
              alt={item.suchtext || "IMAGO Image"}
              fill
              sizes="(max-width: 640px) 100vw, 300px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
              <span className="font-medium text-blue-600">
                {item.fotografen}
              </span>
              <span>{item.datum}</span>
            </div>

            <h3 className="mb-2 text-lg font-bold text-gray-900">
              Bildnummer: {item.bildnummer}
            </h3>

            <p className="line-clamp-3 text-sm text-gray-600">
              {item.suchtext}
            </p>

            <div className="mt-auto pt-4">
              {item.restrictions && item.restrictions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {item.restrictions.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                  Standard License
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResultsList;
