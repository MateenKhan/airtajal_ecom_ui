"use client"

import { HttpTypes } from "@medusajs/types"

export const listCollectionsClient = async (): Promise<{
  collections: HttpTypes.StoreCollection[]
  count: number
}> => {
  try {
    const response = await fetch("/api/collections", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch collections")
    }

    const data = await response.json()
    return {
      collections: data.collections || [],
      count: data.collections?.length || 0,
    }
  } catch (error) {
    console.error("Error fetching collections:", error)
    return {
      collections: [],
      count: 0,
    }
  }
}