"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

export const listRegions = async () => {
  const next = {
    ...(await getCacheOptions("regions")),
  }

  return sdk.client
    .fetch<{ regions: HttpTypes.StoreRegion[] }>(`/store/regions`, {
      method: "GET",
      next,
      cache: "force-cache",
    })
    .then(({ regions }) => {
      // Filter to only return India region
      return regions.filter(region => region.currency_code === 'inr')
    })
    .catch(medusaError)
}

export const retrieveRegion = async (id: string) => {
  const next = {
    ...(await getCacheOptions(["regions", id].join("-"))),
  }

  return sdk.client
    .fetch<{ region: HttpTypes.StoreRegion }>(`/store/regions/${id}`, {
      method: "GET",
      next,
      cache: "force-cache",
    })
    .then(({ region }) => {
      // Only return if it's India region
      if (region.currency_code === 'inr') {
        return region
      }
      throw new Error('Region not found or not supported')
    })
    .catch(medusaError)
}

const regionMap = new Map<string, HttpTypes.StoreRegion>()

export const getRegion = async (countryCode: string = "in") => {
  try {
    // Always try to get India first
    if (regionMap.has("in")) {
      return regionMap.get("in")
    }

    const regions = await listRegions()

    if (!regions || regions.length === 0) {
      return null
    }

    // Only map India region
    regions.forEach((region) => {
      if (region.currency_code === 'inr') {
        region.countries?.forEach((c) => {
          regionMap.set(c?.iso_2 ?? "", region)
        })
      }
    })

    // Always return India region regardless of countryCode
    return regionMap.get("in") || regions[0] || null

  } catch (e: any) {
    return null
  }
}
