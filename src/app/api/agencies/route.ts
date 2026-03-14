import { NextResponse } from "next/server";
import imagoData from "../../../data/mockData";
import { ImageMetaData } from "@/lib/types";

export async function GET() {
  try {
    const uniqueAgencies = Array.from(
      new Set(imagoData.map((item: ImageMetaData) => item.fotografen)),
    )
      .filter(Boolean)
      .sort();

    return NextResponse.json(uniqueAgencies);
  } catch (error) {
    console.error("Failed to parse agencies:", error);
    return NextResponse.json([]);
  }
}
