import { sdk } from "@lib/config"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await sdk.client.fetch<{ 
      product_categories: any[] 
    }>("/store/product-categories", {
      query: {
        fields: "*category_children, *products, *parent_category, *parent_category.parent_category",
        limit: "100"
      },
      cache: "no-store", // Disable caching for API routes
  })
    
    return NextResponse.json({ 
      product_categories: response.product_categories || []
    })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    )
  }
}
