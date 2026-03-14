type Metrics = {
  totalSearches: number;
  totalResponseTimeMs: number;
  keywordCounts: Record<string, number>;
};

const globalMetrics = globalThis as unknown as { _metrics: Metrics };

if (!globalMetrics._metrics) {
  globalMetrics._metrics = {
    totalSearches: 0,
    totalResponseTimeMs: 0,
    keywordCounts: {},
  };
}

export const metrics = globalMetrics._metrics;

export function recordSearchMetrics(
  keyword: string | null,
  responseTimeMs: number,
) {
  metrics.totalSearches += 1;
  metrics.totalResponseTimeMs += responseTimeMs;

  if (keyword) {
    const normalized = keyword.toLowerCase().trim();
    if (!metrics.keywordCounts[normalized]) {
      metrics.keywordCounts[normalized] = 0;
    }
    metrics.keywordCounts[normalized] += 1;
  }
}

export function getMetricsSummary() {
  const topKeywords = Object.entries(metrics.keywordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([keyword, count]) => ({ keyword, count }));

  const avgTime =
    metrics.totalSearches === 0
      ? 0
      : metrics.totalResponseTimeMs / metrics.totalSearches;

  return {
    totalSearches: metrics.totalSearches,
    averageResponseTimeMs: Math.round(avgTime * 100) / 100,
    topKeywords,
  };
}
