"use client"

import { HttpTypes } from "@medusajs/types"

export const listCategoriesClient = async (): Promise<HttpTypes.StoreProductCategory[]> => {
  try {
    const response = await fetch("/api/categories", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch categories")
    }

    const data = await response.json()
    return data.product_categories || []
  } catch (error) {
    console.error("Error fetching categories:", error)
    return []
  }
}