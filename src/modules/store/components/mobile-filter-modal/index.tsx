"use client"

import { useState } from "react"
import { Button } from "@medusajs/ui"
import Modal from "@modules/common/components/modal"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import SortProducts from "@modules/store/components/refinement-list/sort-products"
import CategoryFilter from "@modules/store/components/refinement-list/category-filter"
import CollectionFilter from "@modules/store/components/refinement-list/collection-filter"
import PriceRangeFilter from "@modules/store/components/refinement-list/price-range-filter"
import AvailabilityFilter from "@modules/store/components/refinement-list/availability-filter"
import TagFilter from "@modules/store/components/refinement-list/tag-filter"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

type MobileFilterModalProps = {
  sortBy: SortOptions
  activeFilterCount: number
}

const MobileFilterModal = ({ sortBy, activeFilterCount }: MobileFilterModalProps) => {
  const [isOpen, setIsOpen] = useState(false)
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
    setIsOpen(false)
  }

  const openModal = () => setIsOpen(true)
  const closeModal = () => setIsOpen(false)

  return (
    <>
      {/* Filter Button */}
      <Button
        variant="secondary"
        size="small"
        onClick={openModal}
        className="relative"
      >
        <svg
          className="w-4 h-4 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        Filters
        {activeFilterCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-ui-fg-interactive text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {/* Filter Modal */}
      <Modal
        isOpen={isOpen}
        close={closeModal}
        size="medium"
        data-testid="mobile-filter-modal"
      >
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto mt-4 max-h-[90vh] overflow-hidden flex flex-col">
          <Modal.Title>
            <span className="text-large-semi">Filters & Sort</span>
          </Modal.Title>
          
          <Modal.Body>
            <div className="flex-1 overflow-y-auto px-1">
              <div className="flex flex-col gap-6 py-4">
                {/* Clear All Filters Button */}
                {activeFilterCount > 0 && (
                  <div className="pb-4 border-b border-ui-border-base">
                    <button
                      onClick={clearAllFilters}
                      className="text-sm text-ui-fg-interactive hover:text-ui-fg-interactive-hover underline"
                    >
                      Clear all filters ({activeFilterCount})
                    </button>
                  </div>
                )}

                {/* Sort */}
                <SortProducts sortBy={sortBy} setQueryParams={setQueryParams} />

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
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              variant="secondary"
              onClick={closeModal}
              className="flex-1"
            >
              Close
            </Button>
          </Modal.Footer>
        </div>
      </Modal>
    </>
  )
}

export default MobileFilterModal