"use client"

import Breadcrumb, { BreadcrumbItem } from "./breadcrumb"
import { useBreadcrumb } from "@lib/hooks/use-breadcrumb"

interface BreadcrumbWrapperProps {
  className?: string
  showHome?: boolean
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

const BreadcrumbWrapper: React.FC<BreadcrumbWrapperProps> = ({
  className,
  showHome = true,
  customItems,
  product,
  category,
  collection,
}) => {
  const breadcrumbItems = useBreadcrumb({
    customItems,
    product,
    category,
    collection,
  })

  // Don't render if no items at all
  if (breadcrumbItems.length === 0) {
    return null
  }

  return (
    <div className="content-container">
      <Breadcrumb
        items={breadcrumbItems}
        className={className}
        showHome={showHome}
      />
    </div>
  )
}

export default BreadcrumbWrapper