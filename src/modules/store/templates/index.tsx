import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import EnhancedBreadcrumbWrapper from "@components/ui/breadcrumb/enhanced-breadcrumb-wrapper"
import MobileFilterModal from "@modules/store/components/mobile-filter-modal"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  page,
  countryCode,
  searchQuery,
  categoryId,
  collectionId,
  priceMin,
  priceMax,
  availability,
  tags,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  searchQuery?: string
  categoryId?: string
  collectionId?: string
  priceMin?: string
  priceMax?: string
  availability?: string
  tags?: string
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  // Count active filters for display
  const getActiveFilterCount = () => {
    let count = 0
    if (categoryId) count++
    if (collectionId) count++
    if (priceMin || priceMax) count++
    if (availability && availability !== "all") count++
    if (tags) count++
    return count
  }

  const activeFilterCount = getActiveFilterCount()

  return (
    <>
      <EnhancedBreadcrumbWrapper
        currentPageTitle="All Products"
        currentPageHref="/store"
      />
      <div
        className="flex flex-col small:flex-row small:items-start py-6 content-container small:gap-12"
        data-testid="category-container"
      >
        {/* Desktop Filters - Hidden on mobile */}
        <div className="hidden small:block small:flex-shrink-0">
          <RefinementList sortBy={sort} />
        </div>

        <div className="w-full">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 data-testid="store-page-title" className="text-2xl-semi">
                All products
              </h1>
              
              {/* Mobile Filter Button */}
              <div className="small:hidden">
                <MobileFilterModal 
                  sortBy={sort} 
                  activeFilterCount={activeFilterCount}
                />
              </div>
            </div>

            {(searchQuery || activeFilterCount > 0) && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-ui-fg-subtle mb-4">
                {searchQuery && (
                  <span>
                    Search results for: <span className="font-medium text-ui-fg-base">"{searchQuery}"</span>
                  </span>
                )}
                {searchQuery && activeFilterCount > 0 && (
                  <span>•</span>
                )}
                {activeFilterCount > 0 && (
                  <span>
                    {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} applied
                  </span>
                )}
              </div>
            )}
          </div>
          <Suspense fallback={<SkeletonProductGrid />}>
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              countryCode={countryCode}
              searchQuery={searchQuery}
              categoryId={categoryId}
              collectionId={collectionId}
              priceMin={priceMin}
              priceMax={priceMax}
              availability={availability}
              tags={tags}
            />
          </Suspense>
        </div>
      </div>
    </>
  )
}

export default StoreTemplate
