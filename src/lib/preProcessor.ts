import { ImageMetaData, PreProcessedData } from "./types";

export const preProcessItem = (apiData: ImageMetaData): PreProcessedData => {
  let parsedDate = 0;
  if (apiData.datum) {
    const dateChunks = apiData.datum.split(".");
    if (dateChunks.length === 3) {
      const [day, month, year] = dateChunks;
      parsedDate = new Date(`${year}-${month}-${day}T00:00:00Z`).getTime();
    }
  }

  const restrictionRegex = /\bPUBLICATIONxINx\S+/g;
  const restrictionsArr = apiData.suchtext.match(restrictionRegex);
  const restrictions = restrictionsArr ? [...restrictionsArr] : [];
  const parsedSuchtext = apiData.suchtext.replace(restrictionRegex, "").trim();

  return {
    bildnummer: String(apiData.bildnummer),
    suchtext: parsedSuchtext,
    fotografen: apiData.fotografen,
    datum: apiData.datum,
    hoehe: String(apiData.hoehe),
    breite: String(apiData.breite),
    parsedDate,
    restrictions,
  };
};
