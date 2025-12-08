import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"
import { Pagination } from "@modules/store/components/pagination"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

const PRODUCT_LIMIT = 12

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

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  productsIds,
  countryCode,
  searchQuery,
  priceMin,
  priceMax,
  availability,
  tags,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string
  productsIds?: string[]
  countryCode: string
  searchQuery?: string
  priceMin?: string
  priceMax?: string
  availability?: string
  tags?: string
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 12,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (categoryId) {
    queryParams["category_id"] = [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  if (searchQuery) {
    queryParams["q"] = searchQuery
  }

  if (priceMin) {
    queryParams["price_min"] = priceMin
  }

  if (priceMax) {
    queryParams["price_max"] = priceMax
  }

  if (availability) {
    queryParams["availability"] = availability
  }

  if (tags) {
    queryParams["tags"] = tags
  }

  if (sortBy === "created_at") {
    queryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  let {
    response: { products, count },
  } = await listProductsWithSort({
    page,
    queryParams,
    sortBy,
    countryCode,
  })

  const totalPages = Math.ceil(count / PRODUCT_LIMIT)

  // Helper function to get active filter count
  const getActiveFilterCount = () => {
    let filterCount = 0
    if (categoryId) filterCount++
    if (collectionId) filterCount++
    if (priceMin || priceMax) filterCount++
    if (availability && availability !== "all") filterCount++
    if (tags) filterCount++
    return filterCount
  }

  const activeFilterCount = getActiveFilterCount()

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-ui-fg-subtle mb-4">
          <svg
            className="w-16 h-16 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-ui-fg-base mb-2">
          No products found
        </h3>
        <p className="text-ui-fg-subtle max-w-md">
          {searchQuery || activeFilterCount > 0
            ? `We couldn't find any products matching your ${searchQuery ? 'search' : 'filters'}${searchQuery ? ` "${searchQuery}"` : ''}. Try adjusting your ${searchQuery && activeFilterCount > 0 ? 'search terms or filters' : searchQuery ? 'search terms' : 'filters'}.`
            : "There are currently no products available."}
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Results summary */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-ui-fg-subtle">
          <span>
            Showing {((page - 1) * PRODUCT_LIMIT) + 1} - {Math.min(page * PRODUCT_LIMIT, count)} of {count} products
          </span>
          {(searchQuery || activeFilterCount > 0) && (
            <span>
              {searchQuery && `"${searchQuery}"`}
              {searchQuery && activeFilterCount > 0 && " • "}
              {activeFilterCount > 0 && `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} applied`}
            </span>
          )}
        </div>
      </div>

      <ul
        className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
        data-testid="products-list"
      >
        {products.map((p) => {
          return (
            <li key={p.id}>
              <ProductPreview product={p} region={region} />
            </li>
          )
        })}
      </ul>
      {totalPages > 1 && (
        <Pagination
          data-testid="product-pagination"
          page={page}
          totalPages={totalPages}
        />
      )}
    </>
  )
}
