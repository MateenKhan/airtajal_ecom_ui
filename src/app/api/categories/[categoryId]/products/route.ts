import { NextRequest, NextResponse } from "next/server"
import { sdk } from "@lib/config"

export async function GET(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    const { categoryId } = params
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get("limit") || "8")
    const countryCode = searchParams.get("countryCode") || "in" // Default to India

    // Use direct SDK call instead of listProductsWithSort
    const response = await sdk.client.fetch<{ products: any[]; count: number }>(`/store/products`, {
      query: {
        category_id: [categoryId],
        limit,
        fields: "*variants,*variants.prices,*images",
      },
      
    })

    const products = response.products || []
    const count = response.count || 0

    return NextResponse.json({
      success: true,
      products,
      count,
      categoryId
    })
  } catch (error) {
    const err = error as any
    return NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch products", 
        details: err?.message || "Unknown error",
        categoryId: params?.categoryId || "unknown"
      },
      { status: 500 }
    )
  }
}
