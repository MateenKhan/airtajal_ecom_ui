// import { Metadata } from "next"

// import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
// import StoreTemplate from "@modules/store/templates"

// export const metadata: Metadata = {
//   title: "Store",
//   description: "Explore all of our products.",
// }

// type Props = {
//   searchParams: Promise<{
//     sortBy?: SortOptions
//     page?: string
//     q?: string
//   }>
//   params: Promise<{ countryCode: string }>
// }

// export default async function StorePage({ searchParams, params }: Props) {
//   const { sortBy, page, q } = await searchParams
//   const { countryCode } = await params

//   return (
//     <StoreTemplate
//       sortBy={sortBy}
//       page={page}
//       countryCode={countryCode}
//       searchQuery={q}
//     />
//   )
// }
import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Store",
  description: "Explore all of our products.",
}

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    q?: string
    category_id?: string
    collection_id?: string
    price_min?: string
    price_max?: string
    availability?: string
    tags?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage(props: Params) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { 
    sortBy, 
    page, 
    q,
    category_id,
    collection_id,
    price_min,
    price_max,
    availability,
    tags
  } = searchParams

  return (
    <>
      <StoreTemplate
        sortBy={sortBy}
        page={page}
        countryCode={params.countryCode}
        searchQuery={q}
        categoryId={category_id}
        collectionId={collection_id}
        priceMin={price_min}
        priceMax={price_max}
        availability={availability}
        tags={tags}
      />

      {/* Map removed on store page */}
    </>
  )
}
