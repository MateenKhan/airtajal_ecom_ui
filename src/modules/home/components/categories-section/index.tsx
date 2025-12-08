"use client"

import { HttpTypes } from "@medusajs/types"
import Link from "next/link"

type CategoriesSectionProps = {
  categories: HttpTypes.StoreProductCategory[]
  region: HttpTypes.StoreRegion
  countryCode: string
}

export default function CategoriesSection({
  categories,
  region,
  countryCode,
}: CategoriesSectionProps) {
  // Filter out child categories - only show parent categories
  const parentCategories = categories?.filter(cat => !cat.parent_category) || []

  if (!parentCategories || parentCategories.length === 0) {
    return null
  }

  return (
    <div className="content-container py-12">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-ui-fg-base mb-4">
          Shop by Category
        </h2>
        <p className="text-ui-fg-subtle">
          Discover our premium collection across different categories
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-8">
        {parentCategories.slice(0, 8).map((category) => (
          <Link
            key={category.id}
            href={`/${countryCode}/categories/${category.handle}`}
            className="px-6 py-3 rounded-full border-2 bg-white text-ui-fg-base border-ui-border-base hover:border-ui-bg-interactive hover:shadow-md hover:bg-ui-bg-interactive hover:text-white transition-all duration-200 font-medium"
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  )
}