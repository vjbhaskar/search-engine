import { NextResponse } from "next/server";
import { search, processor, getAllItems } from "@/lib/search";
import { recordSearchMetrics } from "@/lib/metrics";
import rawData from "@/data/mockData";

let isInitialized = false;

export async function GET(request: Request) {
  try {
    if (!isInitialized) {
      processor(rawData);
      isInitialized = true;
    }

    const startTime = performance.now();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const pageParam = searchParams.get("page");
    const creditFilter = searchParams.get("credit");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const sort = searchParams.get("sort");
    const restrictionParam = searchParams.get("restriction");

    let page = 1;
    if (pageParam) {
      page = parseInt(pageParam, 10);
      if (isNaN(page) || page < 1) {
        return NextResponse.json(
          { error: "Invalid 'page' parameter." },
          { status: 400 },
        );
      }
    }
    const pageSize = 12;

    let results = query ? search(query) : getAllItems();

    if (creditFilter) {
      results = results.filter((item) => item.fotografen === creditFilter);
    }

    if (dateFrom) {
      const fromTimestamp = new Date(dateFrom).getTime();
      results = results.filter((item) => item.parsedDate >= fromTimestamp);
    }
    if (dateTo) {
      const toTimestamp = new Date(dateTo).getTime();
      results = results.filter((item) => item.parsedDate <= toTimestamp);
    }

    if (restrictionParam) {
      if (restrictionParam === "none") {
        results = results.filter(
          (item) => !item.restrictions || item.restrictions.length === 0,
        );
      } else {
        results = results.filter(
          (item) =>
            item.restrictions && item.restrictions.includes(restrictionParam),
        );
      }
    }

    if (sort === "asc") {
      results.sort((a, b) => a.parsedDate - b.parsedDate);
    } else if (sort === "desc") {
      results.sort((a, b) => b.parsedDate - a.parsedDate);
    }

    const total = results.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedResults = results.slice(startIndex, startIndex + pageSize);
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    recordSearchMetrics(query, responseTime);

    return NextResponse.json({
      items: paginatedResults,
      page,
      pageSize,
      total,
      totalPages,
    });
  } catch (error) {
    console.error("Search API Exception:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your request." },
      { status: 500 },
    );
  }
}
