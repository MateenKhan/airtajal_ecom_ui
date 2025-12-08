"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import SortProducts, { SortOptions } from "./sort-products"
import CategoryFilter from "./category-filter"
import CollectionFilter from "./collection-filter"
import PriceRangeFilter from "./price-range-filter"
import AvailabilityFilter from "./availability-filter"
import TagFilter from "./tag-filter"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  'data-testid'?: string
}

const RefinementList = ({ sortBy, 'data-testid': dataTestId }: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      if (value) {
        params.set(name, value)
        // Reset to first page when filtering
        params.delete("page")
      } else {
        params.delete(name)
      }

      return params.toString()
    },
    [searchParams]
  )

  const setQueryParams = (name: string, value: string) => {
    const query = createQueryString(name, value)
    router.push(`${pathname}?${query}`)
  }

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams)
    // Keep only sortBy and search query
    const sortBy = params.get("sortBy")
    const q = params.get("q")
    
    const newParams = new URLSearchParams()
    if (sortBy) newParams.set("sortBy", sortBy)
    if (q) newParams.set("q", q)
    
    router.push(`${pathname}?${newParams.toString()}`)
  }

  // Check if any filters are active
  const hasActiveFilters = searchParams.has("category_id") || 
                          searchParams.has("collection_id") || 
                          searchParams.has("price_min") || 
                          searchParams.has("price_max") || 
                          searchParams.has("availability") || 
                          searchParams.has("tags")

  return (
    <div className="flex small:flex-col gap-6 py-4 mb-8 small:px-0 pl-6 small:min-w-[300px] small:max-w-[320px]">
      <div className="flex flex-col gap-6">
        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <div className="pb-4 border-b border-ui-border-base">
            <button
              onClick={clearAllFilters}
              className="text-sm text-ui-fg-interactive hover:text-ui-fg-interactive-hover underline"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Sort */}
        <SortProducts sortBy={sortBy} setQueryParams={setQueryParams} data-testid={dataTestId} />

        {/* Category Filter */}
        <CategoryFilter setQueryParams={setQueryParams} />

        {/* Collection Filter */}
        <CollectionFilter setQueryParams={setQueryParams} />

        {/* Price Range Filter */}
        <PriceRangeFilter setQueryParams={setQueryParams} />

        {/* Availability Filter */}
        <AvailabilityFilter setQueryParams={setQueryParams} />

        {/* Tag Filter */}
        <TagFilter setQueryParams={setQueryParams} />
      </div>
    </div>
  )
}

export default RefinementList
