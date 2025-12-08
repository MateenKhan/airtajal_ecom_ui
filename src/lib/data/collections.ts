"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

export const retrieveCollection = async (id: string) => {
  const next = {
    ...(await getCacheOptions("collections")),
    revalidate: 60, // Revalidate every 60 seconds
  }

  return sdk.client
    .fetch<{ collection: HttpTypes.StoreCollection }>(
      `/store/collections/${id}`,
      {
        next,
        cache: "force-cache",
      }
    )
    .then(({ collection }) => collection)
}

export const listCollections = async (
  queryParams: Record<string, string> = {}
): Promise<{ collections: HttpTypes.StoreCollection[]; count: number }> => {
  // Use shorter revalidation in development, longer in production
  const revalidateTime = process.env.NODE_ENV === "development" ? 10 : 60
  
  const next = {
    ...(await getCacheOptions("collections")),
    revalidate: revalidateTime,
  }

  queryParams.limit = queryParams.limit || "100"
  queryParams.offset = queryParams.offset || "0"

  return sdk.client
    .fetch<{ collections: HttpTypes.StoreCollection[]; count: number }>(
      "/store/collections",
      {
        query: queryParams,
        next,
        cache: "force-cache",
      }
    )
    .then(({ collections }) => ({ collections, count: collections.length }))
}

// Helper function to get collections excluding carousel collections
export const listCollectionsExcludingCarousel = async (
  queryParams: Record<string, string> = {}
): Promise<{ collections: HttpTypes.StoreCollection[]; count: number }> => {
  const { collections } = await listCollections(queryParams)
  
  // Filter out carousel collections
  const filteredCollections = collections.filter(collection => {
    const title = collection.title?.toLowerCase() || ""
    const handle = collection.handle?.toLowerCase() || ""
    
    // Exclude carousel collections
    return !(
      title.includes("carosel") || 
      title.includes("carousel") ||
      handle.includes("carosel") ||
      handle.includes("carousel")
    )
  })
  
  return { 
    collections: filteredCollections, 
    count: filteredCollections.length 
  }
}

export const getCollectionByHandle = async (
  handle: string
): Promise<HttpTypes.StoreCollection> => {
  const next = {
    ...(await getCacheOptions("collections")),
    revalidate: 60, // Revalidate every 60 seconds
  }

  return sdk.client
    .fetch<HttpTypes.StoreCollectionListResponse>(`/store/collections`, {
      query: { handle, fields: "*products" },
      next,
      cache: "force-cache",
    })
    .then(({ collections }) => collections[0])
}
