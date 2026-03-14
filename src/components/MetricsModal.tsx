"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";

interface MetricsData {
  totalSearches: number;
  averageResponseTimeMs: number;
  topKeywords: { keyword: string; count: number }[];
}

const MetricsModal = () => {
  const [open, setOpen] = useState(false);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchMetrics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/metrics");
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (error) {
      console.error("Failed to fetch metrics", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      fetchMetrics();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 font-medium">
          <Activity className="h-4 w-4 text-blue-600" />
          View Server Metrics
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Live Usage Metrics</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-4">
          {isLoading || !metrics ? (
            <div className="text-center text-sm text-gray-500">
              Loading metrics...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col rounded-lg border bg-gray-50 p-4">
                  <span className="text-xs font-semibold uppercase text-gray-500">
                    Total Searches
                  </span>
                  <span className="text-2xl font-black text-gray-900">
                    {metrics.totalSearches}
                  </span>
                </div>
                <div className="flex flex-col rounded-lg border bg-gray-50 p-4">
                  <span className="text-xs font-semibold uppercase text-gray-500">
                    Avg Response Time
                  </span>
                  <span className="text-2xl font-black text-blue-600">
                    {metrics.averageResponseTimeMs}{" "}
                    <span className="text-sm font-medium text-gray-500">
                      ms
                    </span>
                  </span>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-semibold text-gray-900">
                  Most Common Keywords
                </h4>
                {metrics.topKeywords.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No searches performed yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {metrics.topKeywords.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded border-b pb-2 last:border-0"
                      >
                        <span className="font-medium text-gray-700">
                          {`"${item.keyword}"`}
                        </span>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800">
                          {item.count}x
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MetricsModal;
