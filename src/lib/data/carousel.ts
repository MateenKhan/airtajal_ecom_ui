"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { getCacheOptions } from "./cookies"

export type CarouselImage = {
  src: string
  alt?: string
  productId?: string
  productHandle?: string
  productTitle?: string
}

export type CarouselData = {
  images: CarouselImage[]
  collection?: {
    id: string
    title: string
    handle: string
  }
  totalProducts?: number
}

export const getCarouselImages = async (): Promise<CarouselImage[]> => {
  const next = {
    ...(await getCacheOptions("carousel-images")),
  }

  try {
    const response = await sdk.client.fetch<CarouselData>(`/store/carousel`, {
      method: "GET",
      next,
      cache: "force-cache",
    })
    return response.images || []
  } catch (error) {
    // Return empty array as fallback instead of throwing
    return []
  }
}

export const getCarouselData = async (): Promise<CarouselData> => {
  const next = {
    ...(await getCacheOptions("carousel-images")),
  }

  return sdk.client
    .fetch<CarouselData>(`/store/carousel`, {
      method: "GET",
      next,
      cache: "force-cache",
    })
    .then((data) => data)
    .catch((error) => {
      return { images: [] }
    })
}




