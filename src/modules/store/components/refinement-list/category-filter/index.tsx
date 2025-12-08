"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ChevronDownMini } from "@medusajs/icons"
import { Text, clx } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { listCategoriesClient } from "@lib/data/client-categories"

type CategoryFilterProps = {
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const CategoryFilter = ({
  setQueryParams,
  "data-testid": dataTestId,
}: CategoryFilterProps) => {
  const searchParams = useSearchParams()
  const [categories, setCategories] = useState<HttpTypes.StoreProductCategory[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const selectedCategoryId = searchParams.get("category_id")

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const fetchedCategories = await listCategoriesClient()
        setCategories(fetchedCategories)
      } catch (error) {
        console.error("Error fetching categories:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  const handleCategoryChange = (categoryId: string) => {
    if (selectedCategoryId === categoryId) {
      // If the same category is selected, deselect it
      setQueryParams("category_id", "")
    } else {
      setQueryParams("category_id", categoryId)
    }
  }

  const selectedCategory = categories.find(cat => cat.id === selectedCategoryId)

  if (loading) {
    return (
      <div className="flex flex-col gap-y-3">
        <Text className="txt-compact-small-plus text-ui-fg-muted">Category</Text>
        <div className="animate-pulse">
          <div className="h-4 bg-ui-bg-subtle rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-ui-bg-subtle rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-ui-bg-subtle rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  if (categories.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-3" data-testid={dataTestId}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full"
      >
        <Text className="txt-compact-small-plus text-ui-fg-muted">Category</Text>
        <ChevronDownMini
          className={clx("transition-transform text-ui-fg-muted", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div className="flex flex-col gap-y-2 max-h-48 overflow-y-auto">
          {/* Clear category filter option */}
          <button
            onClick={() => handleCategoryChange("")}
            className={clx(
              "text-left text-sm py-1 px-2 rounded hover:bg-ui-bg-subtle transition-colors",
              {
                "text-ui-fg-base font-medium": !selectedCategoryId,
                "text-ui-fg-subtle": selectedCategoryId,
              }
            )}
          >
            All Categories
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={clx(
                "text-left text-sm py-1 px-2 rounded hover:bg-ui-bg-subtle transition-colors",
                {
                  "text-ui-fg-base font-medium": selectedCategoryId === category.id,
                  "text-ui-fg-subtle": selectedCategoryId !== category.id,
                }
              )}
              data-testid="category-option"
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {/* Show selected category */}
      {selectedCategory && (
        <div className="text-xs text-ui-fg-subtle">
          Selected: <span className="font-medium">{selectedCategory.name}</span>
        </div>
      )}
    </div>
  )
}

export default CategoryFilter