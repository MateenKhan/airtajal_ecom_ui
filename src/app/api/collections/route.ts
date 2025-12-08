import { sdk } from "@lib/config"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const queryParams = {
      limit: "100",
      offset: "0"
    }

    const response = await sdk.client.fetch<{ 
      collections: any[]; 
      count: number 
    }>("/store/collections", {
      query: queryParams,
      cache: "no-store", // Disable caching for API routes
    })

    return NextResponse.json({ 
      collections: response.collections || [],
      count: response.collections?.length || 0 
    })
  } catch (error) {
    console.error("Error fetching collections:", error)
    return NextResponse.json(
      { error: "Failed to fetch collections" },
      { status: 500 }
    )
  }
}