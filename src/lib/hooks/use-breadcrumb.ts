"use client"

import { useParams, usePathname } from "next/navigation"
import { useMemo } from "react"
import { BreadcrumbItem } from "@components/ui/breadcrumb/breadcrumb"

interface UseBreadcrumbProps {
  customItems?: BreadcrumbItem[]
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
}

export const useBreadcrumb = ({
  customItems,
  product,
  category,
  collection,
}: UseBreadcrumbProps = {}): BreadcrumbItem[] => {
  const pathname = usePathname()
  const params = useParams()

  return useMemo(() => {
    if (customItems) {
      return customItems
    }

    const breadcrumbItems: BreadcrumbItem[] = []

    // Handle product pages
    if (product) {
      // Add collection if available
      if (product.collection) {
        breadcrumbItems.push({
          title: product.collection.title,
          href: `/collections/${product.collection.handle}`,
        })
      }
      
      // Add category breadcrumbs if available
      if (product.categories && product.categories.length > 0) {
        const category = product.categories[0]
        
        // Build category hierarchy
        const categoryPath: Array<{ name: string; handle: string }> = []
        let currentCategory = category
        
        while (currentCategory) {
          categoryPath.unshift({
            name: currentCategory.name,
            handle: currentCategory.handle,
          })
          currentCategory = currentCategory.parent_category as any
        }
        
        categoryPath.forEach((cat) => {
          breadcrumbItems.push({
            title: cat.name,
            href: `/categories/${cat.handle}`,
          })
        })
      }

      // Add product
      breadcrumbItems.push({
        title: product.title,
        href: `/products/${product.handle}`,
        isCurrentPage: true,
      })

      return breadcrumbItems
    }

    // Handle category pages
    if (category) {
      const categoryPath: Array<{ name: string; handle: string }> = []
      let currentCategory = category
      
      while (currentCategory) {
        categoryPath.unshift({
          name: currentCategory.name,
          handle: currentCategory.handle,
        })
        currentCategory = currentCategory.parent_category as any
      }
      
      categoryPath.forEach((cat, index) => {
        const isLast = index === categoryPath.length - 1
        breadcrumbItems.push({
          title: cat.name,
          href: isLast ? undefined : `/categories/${cat.handle}`,
          isCurrentPage: isLast,
        })
      })

      return breadcrumbItems
    }

    // Handle collection pages
    if (collection) {
      breadcrumbItems.push({
        title: collection.title,
        href: `/collections/${collection.handle}`,
        isCurrentPage: true,
      })

      return breadcrumbItems
    }

    // Handle other routes based on pathname
    const pathSegments = pathname.split('/').filter(Boolean)
    
    // Remove country code from segments
    if (params.countryCode && pathSegments[0] === params.countryCode) {
      pathSegments.shift()
    }

    pathSegments.forEach((segment, index) => {
      const isLast = index === pathSegments.length - 1
      const href = `/${pathSegments.slice(0, index + 1).join('/')}`
      
      // Convert segment to readable title
      const title = segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')

      breadcrumbItems.push({
        title,
        href: isLast ? undefined : href,
        isCurrentPage: isLast,
      })
    })

    return breadcrumbItems
  }, [pathname, params, customItems, product, category, collection])
}