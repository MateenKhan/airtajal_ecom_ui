"use client"

import { useEffect, Suspense } from "react"
import Breadcrumb, { BreadcrumbItem } from "./breadcrumb"
import { useBreadcrumbContext } from "@lib/context/breadcrumb-context"

interface EnhancedBreadcrumbWrapperProps {
  className?: string
  showHome?: boolean
  // Page context data
  product?: {
    title: string
    handle: string
    collection?: {
      title: string
      handle: string
    }
    categories?: Array<{
      name: string
      handle: string
      parent_category?: {
        name: string
        handle: string
      }
    }>
  }
  category?: {
    name: string
    handle: string
    parent_category?: {
      name: string
      handle: string
    }
  }
  collection?: {
    title: string
    handle: string
  }
  customItems?: BreadcrumbItem[]
  // Current page info
  currentPageTitle?: string
  currentPageHref?: string
}

const BreadcrumbContent: React.FC<EnhancedBreadcrumbWrapperProps> = ({
  className,
  showHome = true,
  product,
  category,
  collection,
  customItems,
  currentPageTitle,
  currentPageHref,
}) => {
  const { addNavigationStep, getContextualBreadcrumbs } = useBreadcrumbContext()

  // Add current page to navigation history
  useEffect(() => {
    if (currentPageHref && currentPageTitle) {
      addNavigationStep({
        title: currentPageTitle,
        href: currentPageHref,
      })
    }
  }, [currentPageHref, currentPageTitle, addNavigationStep])

  // Add product context to navigation history
  useEffect(() => {
    if (product) {
      addNavigationStep({
        title: product.title,
        href: `/products/${product.handle}`,
        context: {
          productHandle: product.handle,
          productTitle: product.title,
          categoryHandle: product.categories?.[0]?.handle,
          categoryName: product.categories?.[0]?.name,
          collectionHandle: product.collection?.handle,
          collectionTitle: product.collection?.title,
        },
      })
    }
  }, [product, addNavigationStep])

  // Add category context to navigation history
  useEffect(() => {
    if (category) {
      addNavigationStep({
        title: category.name,
        href: `/categories/${category.handle}`,
        context: {
          categoryHandle: category.handle,
          categoryName: category.name,
        },
      })
    }
  }, [category, addNavigationStep])

  // Add collection context to navigation history
  useEffect(() => {
    if (collection) {
      addNavigationStep({
        title: collection.title,
        href: `/collections/${collection.handle}`,
        context: {
          collectionHandle: collection.handle,
          collectionTitle: collection.title,
        },
      })
    }
  }, [collection, addNavigationStep])

  // Get contextual breadcrumbs based on navigation history
  const contextualBreadcrumbs = getContextualBreadcrumbs()
  const breadcrumbItems = customItems || contextualBreadcrumbs

  // Don't render if no items (this allows home page to not show breadcrumbs)
  if (breadcrumbItems.length === 0) {
    return null
  }

  // Remove duplicate Home items
  const filteredBreadcrumbItems = breadcrumbItems.filter((item, index, self) =>
    index === self.findIndex((t) => t.title === item.title && t.href === item.href)
  )

  return (
    <div className="content-container">
      <Breadcrumb
        items={filteredBreadcrumbItems}
        className={className}
        showHome={showHome}
      />
    </div>
  )
}

const EnhancedBreadcrumbWrapper: React.FC<EnhancedBreadcrumbWrapperProps> = (props) => {
  return (
    <Suspense fallback={<div className="content-container"><div className="h-6" /></div>}>
      <BreadcrumbContent {...props} />
    </Suspense>
  )
}

export default EnhancedBreadcrumbWrapper