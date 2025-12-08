"use server"

import { sdk } from "@lib/config"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { getRegion, retrieveRegion } from "./regions"
import { noDivisionCurrencies } from "@lib/constants"

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
}> => {
  if (!countryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const _pageParam = Math.max(pageParam, 1)
  const offset = _pageParam === 1 ? 0 : (_pageParam - 1) * limit

  let region: HttpTypes.StoreRegion | undefined | null

  if (countryCode) {
    region = await getRegion(countryCode)
  } else {
    region = await retrieveRegion(regionId!)
  }

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  return sdk.client
    .fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      `/store/products`,
      {
        method: "GET",
        query: {
          limit,
          offset,
          region_id: region?.id,
          fields:
            "*variants.calculated_price,+variants.inventory_quantity,+metadata,+tags",
          ...queryParams,
        },
        headers,
        next,
        cache: "force-cache",
      }
    )
    .then(({ products, count }) => {
      const nextPage = count > offset + limit ? pageParam + 1 : null

      return {
        response: {
          products,
          count,
        },
        nextPage: nextPage,
        queryParams,
      }
    })
}

// Function to filter products based on search query
const filterProductsBySearch = (
  products: HttpTypes.StoreProduct[],
  searchQuery: string
): HttpTypes.StoreProduct[] => {
  if (!searchQuery || !searchQuery.trim()) {
    return products
  }

  const query = searchQuery.toLowerCase().trim()
  
  return products.filter((product) => {
    // Search in product title
    if (product.title?.toLowerCase().includes(query)) {
      return true
    }
    
    // Search in product description
    if (product.description?.toLowerCase().includes(query)) {
      return true
    }
    
    // Search in product tags
    if (product.tags?.some(tag => tag.value?.toLowerCase().includes(query))) {
      return true
    }
    
    // Search in product metadata
    if (product.metadata) {
      const metadataString = JSON.stringify(product.metadata).toLowerCase()
      if (metadataString.includes(query)) {
        return true
      }
    }
    
    // Search in variant titles
    if (product.variants?.some(variant => 
      variant.title?.toLowerCase().includes(query)
    )) {
      return true
    }
    
    return false
  })
}

// Function to filter products by price range
const filterProductsByPriceRange = (
  products: HttpTypes.StoreProduct[],
  minPrice?: string,
  maxPrice?: string
): HttpTypes.StoreProduct[] => {
  if (!minPrice && !maxPrice) {
    return products
  }

  const min = minPrice ? parseFloat(minPrice) : 0
  const max = maxPrice ? parseFloat(maxPrice) : Infinity

  return products.filter((product) => {
    // Get the lowest price from all variants
    const lowestPrice = product.variants?.reduce((lowest, variant) => {
      const price = variant.calculated_price?.calculated_amount
      if (price && price < lowest) {
        return price
      }
      return lowest
    }, Infinity)

    if (lowestPrice === undefined || lowestPrice === Infinity) {
      return false
    }

    // Use the same currency handling logic as the money utility
    // Check the currency from the variant
    const currencyCode = product.variants?.[0]?.calculated_price?.currency_code?.toLowerCase()
    const shouldDivide = !noDivisionCurrencies.includes(currencyCode || '')
    const priceForComparison = shouldDivide ? lowestPrice / 100 : lowestPrice

    return priceForComparison >= min && priceForComparison <= max
  })
}

// Function to filter products by availability
const filterProductsByAvailability = (
  products: HttpTypes.StoreProduct[],
  availability?: string
): HttpTypes.StoreProduct[] => {
  if (!availability || availability === "all") {
    return products
  }

  return products.filter((product) => {
    const totalInventory = product.variants?.reduce((total, variant) => {
      return total + (variant.inventory_quantity || 0)
    }, 0) || 0

    switch (availability) {
      case "in_stock":
        return totalInventory > 0
      case "out_of_stock":
        return totalInventory === 0
      case "low_stock":
        return totalInventory > 0 && totalInventory < 10
      default:
        return true
    }
  })
}

// Function to filter products by tags
const filterProductsByTags = (
  products: HttpTypes.StoreProduct[],
  tags?: string
): HttpTypes.StoreProduct[] => {
  if (!tags) {
    return products
  }

  const selectedTags = tags.split(",").map(tag => tag.trim().toLowerCase())
  
  return products.filter((product) => {
    if (!product.tags || product.tags.length === 0) {
      return false
    }

    // Check if product has at least one of the selected tags
    return product.tags.some(productTag => 
      selectedTags.includes(productTag.value?.toLowerCase() || "")
    )
  })
}

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
  q?: string
  price_min?: string
  price_max?: string
  availability?: string
  tags?: string
}

/**
 * This will fetch 100 products to the Next.js cache and sort them based on the sortBy parameter.
 * It will then return the paginated products based on the page and limit parameters.
 */
export const listProductsWithSort = async ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams & PaginatedProductsParams
  sortBy?: SortOptions
  countryCode: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductParams & PaginatedProductsParams
}> => {
  const limit = queryParams?.limit || 12
  const searchQuery = queryParams?.q
  const categoryId = queryParams?.category_id
  const collectionId = queryParams?.collection_id
  const priceMin = queryParams?.price_min
  const priceMax = queryParams?.price_max
  const availability = queryParams?.availability
  const tags = queryParams?.tags

  // Create query params for the API call
  const apiQueryParams: any = {
    limit: 100, // Fetch more products to apply client-side filtering
  }

  if (categoryId) {
    apiQueryParams["category_id"] = Array.isArray(categoryId) ? categoryId : [categoryId]
  }

  if (collectionId) {
    apiQueryParams["collection_id"] = Array.isArray(collectionId) ? collectionId : [collectionId]
  }

  if (sortBy === "created_at") {
    apiQueryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
      queryParams,
    }
  }

  let {
    response: { products, count },
  } = await listProducts({
    pageParam: 0,
    queryParams: apiQueryParams,
    countryCode,
  })

  // Apply client-side filters
  let filteredProducts = products

  // Filter by search query
  filteredProducts = filterProductsBySearch(filteredProducts, searchQuery || "")

  // Filter by price range
  filteredProducts = filterProductsByPriceRange(filteredProducts, priceMin, priceMax)

  // Filter by availability
  filteredProducts = filterProductsByAvailability(filteredProducts, availability)

  // Filter by tags
  filteredProducts = filterProductsByTags(filteredProducts, tags)
  
  // Sort the filtered products
  const sortedProducts = sortProducts(filteredProducts, sortBy)
  
  // Calculate pagination based on filtered results
  const filteredCount = filteredProducts.length
  const pageParam = (page - 1) * limit
  const nextPage = filteredCount > pageParam + limit ? pageParam + limit : null
  const paginatedProducts = sortedProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count: filteredCount,
    },
    nextPage,
    queryParams,
  }
}
