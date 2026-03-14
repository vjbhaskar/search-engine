import { ImageMetaData, PreProcessedData } from "./types";
import { preProcessItem } from "./preProcessor";

type IndexEntry = {
  id: string;
  weight: number;
};

const processedDataMap: Map<string, PreProcessedData> = new Map();
const invertedIndex: Map<string, IndexEntry[]> = new Map();

export const tokenize = (text: string): string[] => {
  if (!text) return [];

  return text
    .toLowerCase()
    .replace(/[^\w\säöüß]/gi, "")
    .split(/\s+/)
    .filter((word) => word.length > 1);
};

export function processor(items: ImageMetaData[]) {
  const startTime = performance.now();
  items.forEach((rawItem) => {
    const processed = preProcessItem(rawItem);

    processedDataMap.set(processed.bildnummer, processed);

    const tokenizedSuchtext = new Set(tokenize(processed.suchtext));
    const tokenizedFotografen = new Set(tokenize(processed.fotografen));

    tokenizedSuchtext.forEach((token) => {
      if (!invertedIndex.has(token)) {
        invertedIndex.set(token, []);
      }
      invertedIndex.get(token)!.push({ id: processed.bildnummer, weight: 10 });
    });

    tokenizedFotografen.forEach((token) => {
      if (!invertedIndex.has(token)) {
        invertedIndex.set(token, []);
      }
      invertedIndex.get(token)!.push({ id: processed.bildnummer, weight: 5 });
    });
  });

  const endTime = performance.now();
  console.log(
    `✅ Index built with ${items.length} items in ${(endTime - startTime).toFixed(2)}ms`,
  );
}

export const search = (query: string) => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return [];

  const bildnummberSearched = processedDataMap.get(trimmedQuery);
  if (bildnummberSearched) {
    return [bildnummberSearched];
  }

  const queryTokens = tokenize(query);

  const scoreMap = new Map<string, number>();

  queryTokens.forEach((token) => {
    const matches = invertedIndex.get(token);

    if (matches) {
      matches.forEach((match) => {
        const currentScore = scoreMap.get(match.id) || 0;
        scoreMap.set(match.id, currentScore + match.weight);
      });
    }
  });

  const results = Array.from(scoreMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id, _score]) => processedDataMap.get(id)!);

  return results;
};

export const getAllItems = (): PreProcessedData[] => {
  return Array.from(processedDataMap.values());
};
