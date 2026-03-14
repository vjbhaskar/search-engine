"use client";

import { useQueryState, parseAsInteger } from "nuqs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

const FiltersSidebar = () => {
  const [credit, setCredit] = useQueryState("credit", { shallow: true });
  const [sort, setSort] = useQueryState("sort", { shallow: true });
  const [dateFrom, setDateFrom] = useQueryState("dateFrom", { shallow: true });
  const [dateTo, setDateTo] = useQueryState("dateTo", { shallow: true });
  const [, setPage] = useQueryState("page", parseAsInteger);
  const [availableAgencies, setAvailableAgencies] = useState<string[]>([]);
  const [restriction, setRestriction] = useQueryState("restriction", {
    shallow: true,
  });
  const handleClearFilters = () => {
    setCredit(null);
    setSort(null);
    setDateFrom(null);
    setDateTo(null);
    setPage(1);
    setRestriction(null);
  };

  useEffect(() => {
    const fetchAgencies = async () => {
      try {
        const res = await fetch("/api/agencies");
        if (res.ok) {
          const data = await res.json();
          setAvailableAgencies(data);
        }
      } catch (error) {
        console.error("Error fetching agencies", error);
      }
    };
    fetchAgencies();
  }, []);

  const hasActiveFilters = credit || sort || dateFrom || dateTo;

  return (
    <div className="flex w-full flex-col gap-6 rounded-xl border bg-white p-5 shadow-sm">
      <div>
        <h3 className="text-lg font-bold text-gray-900">Filters</h3>
        <p className="text-sm text-gray-500">Refine your search results</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">
          Sort By Date
        </label>
        <Select
          value={sort || "relevance"}
          onValueChange={(val) => {
            setSort(val === "relevance" ? null : val);
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Best Match (Relevance)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="relevance">Best Match (Relevance)</SelectItem>
            <SelectItem value="desc">Newest First</SelectItem>
            <SelectItem value="asc">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Agency</label>
        <Select
          value={credit || "all"}
          onValueChange={(val) => {
            setCredit(val === "all" ? null : val);
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Agencies" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Agencies</SelectItem>

            {availableAgencies.map((agency) => (
              <SelectItem key={agency} value={agency}>
                {agency}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">
          License Restrictions
        </label>
        <Select
          value={restriction || "all"}
          onValueChange={(val) => {
            setRestriction(val === "all" ? null : val);
            setPage(1);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Licenses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Licenses</SelectItem>
            <SelectItem value="none">Standard License</SelectItem>
            <SelectItem value="PUBLICATIONxINxGERxSUIxAUTxONLY">
              GER, SUI, AUT Only
            </SelectItem>
            <SelectItem value="PUBLICATIONxINxUKxONLY">UK Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">
          Date Range
        </label>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 text-xs font-medium text-gray-500">From</span>
            <Input
              type="date"
              value={dateFrom || ""}
              onChange={(e) => setDateFrom(e.target.value || null)}
              className="h-9 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 text-xs font-medium text-gray-500">To</span>
            <Input
              type="date"
              value={dateTo || ""}
              onChange={(e) => setDateTo(e.target.value || null)}
              className="h-9 text-sm"
            />
          </div>
        </div>
      </div>

      <Button
        variant="outline"
        className="mt-2 w-full font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
        onClick={handleClearFilters}
        disabled={!hasActiveFilters}
      >
        Clear All Filters
      </Button>
    </div>
  );
};

export default FiltersSidebar;
