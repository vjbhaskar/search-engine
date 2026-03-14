export interface ImageMetaData {
  suchtext: string;
  bildnummer: number;
  fotografen: string;
  datum: string;
  hoehe: number;
  breite: number;
}

export interface PreProcessedData {
  suchtext: string;
  bildnummer: string;
  fotografen: string;
  datum: string;
  hoehe: string;
  breite: string;
  parsedDate: number;
  restrictions: string[];
}
