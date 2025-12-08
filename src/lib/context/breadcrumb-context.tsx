"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { BreadcrumbItem } from "@components/ui/breadcrumb/breadcrumb"

interface NavigationStep {
  title: string
  href: string
  timestamp: number
  context?: {
    productHandle?: string
    categoryHandle?: string
    collectionHandle?: string
    productTitle?: string
    categoryName?: string
    collectionTitle?: string
  }
}

interface BreadcrumbContextType {
  navigationHistory: NavigationStep[]
  addNavigationStep: (step: Omit<NavigationStep, "timestamp">) => void
  clearHistory: () => void
  getContextualBreadcrumbs: () => BreadcrumbItem[]
}

const BreadcrumbContext = createContext<BreadcrumbContextType | undefined>(undefined)

export const BreadcrumbProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [navigationHistory, setNavigationHistory] = useState<NavigationStep[]>([])
  const pathname = usePathname()

  const addNavigationStep = (step: Omit<NavigationStep, "timestamp">) => {
    setNavigationHistory(prev => {
      // Don't add duplicate consecutive steps
      if (prev.length > 0 && prev[prev.length - 1].href === step.href) {
        return prev
      }
      
      // Keep only last 10 steps to prevent memory issues
      const newHistory = [...prev, { ...step, timestamp: Date.now() }]
      return newHistory.slice(-10)
    })
  }

  const clearHistory = () => {
    setNavigationHistory([])
  }

  const getContextualBreadcrumbs = (): BreadcrumbItem[] => {
    const currentPath = pathname
    const breadcrumbs: BreadcrumbItem[] = []

    // Handle different page types
    if (currentPath.includes("/products/")) {
      // Product page - show navigation path
      const productHandle = currentPath.split("/products/")[1]
      
      // Try to find category context from history
      const categoryStep = [...navigationHistory]
        .reverse()
        .find(step => step.href.includes("/categories/"))
      
      // Try to find collection context from history
      const collectionStep = [...navigationHistory]
        .reverse()
        .find(step => step.href.includes("/collections/"))

      // Prioritize collection over category if both exist and the collection was visited more recently
      if (collectionStep && categoryStep) {
        if (collectionStep.timestamp > categoryStep.timestamp) {
          breadcrumbs.push({
            title: collectionStep.context?.collectionTitle || "Collection",
            href: collectionStep.href,
          })
        } else {
          breadcrumbs.push({
            title: categoryStep.context?.categoryName || "Category",
            href: categoryStep.href,
          })
        }
      } else if (categoryStep) {
        breadcrumbs.push({
          title: categoryStep.context?.categoryName || "Category",
          href: categoryStep.href,
        })
      } else if (collectionStep) {
        breadcrumbs.push({
          title: collectionStep.context?.collectionTitle || "Collection",
          href: collectionStep.href,
        })
      }

      // Add current product
      const productStep = navigationHistory.find(step => 
        step.href.includes(`/products/${productHandle}`)
      )
      
      breadcrumbs.push({
        title: productStep?.context?.productTitle || "Product",
        href: currentPath,
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/categories/")) {
      // Category page
      const categoryHandle = currentPath.split("/categories/")[1]?.split("/")[0]
      const categoryStep = navigationHistory.find(step => 
        step.href.includes(`/categories/${categoryHandle}`)
      )
      
      breadcrumbs.push({
        title: categoryStep?.context?.categoryName || "Category",
        href: currentPath,
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/collections/")) {
      // Collection page
      const collectionHandle = currentPath.split("/collections/")[1]?.split("/")[0]
      const collectionStep = navigationHistory.find(step => 
        step.href.includes(`/collections/${collectionHandle}`)
      )
      
      breadcrumbs.push({
        title: collectionStep?.context?.collectionTitle || "Collection",
        href: currentPath,
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/cart")) {
      // Cart page - show path from product if available
      const lastProductStep = [...navigationHistory]
        .reverse()
        .find(step => step.href.includes("/products/"))
      
      if (lastProductStep) {
        // Find the most recent category or collection context for the product
        const categoryStep = [...navigationHistory]
          .reverse()
          .find(step => step.href.includes("/categories/"))
        
        const collectionStep = [...navigationHistory]
          .reverse()
          .find(step => step.href.includes("/collections/"))

        // Add category or collection context (prioritize the more recent one)
        if (collectionStep && categoryStep) {
          if (collectionStep.timestamp > categoryStep.timestamp) {
            breadcrumbs.push({
              title: collectionStep.context?.collectionTitle || "Collection",
              href: collectionStep.href,
            })
          } else {
            breadcrumbs.push({
              title: categoryStep.context?.categoryName || "Category",
              href: categoryStep.href,
            })
          }
        } else if (categoryStep) {
          breadcrumbs.push({
            title: categoryStep.context?.categoryName || "Category",
            href: categoryStep.href,
          })
        } else if (collectionStep) {
          breadcrumbs.push({
            title: collectionStep.context?.collectionTitle || "Collection",
            href: collectionStep.href,
          })
        }

        breadcrumbs.push({
          title: lastProductStep.context?.productTitle || "Product",
          href: lastProductStep.href,
        })
      }

      breadcrumbs.push({
        title: "Cart",
        href: "/cart",
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/checkout")) {
      // Checkout page - show full journey
      const lastProductStep = [...navigationHistory]
        .reverse()
        .find(step => step.href.includes("/products/"))
      
      if (lastProductStep) {
        // Find the most recent category or collection context
        const categoryStep = [...navigationHistory]
          .reverse()
          .find(step => step.href.includes("/categories/"))
        
        const collectionStep = [...navigationHistory]
          .reverse()
          .find(step => step.href.includes("/collections/"))

        // Add category or collection context (prioritize the more recent one)
        if (collectionStep && categoryStep) {
          if (collectionStep.timestamp > categoryStep.timestamp) {
            breadcrumbs.push({
              title: collectionStep.context?.collectionTitle || "Collection",
              href: collectionStep.href,
            })
          } else {
            breadcrumbs.push({
              title: categoryStep.context?.categoryName || "Category",
              href: categoryStep.href,
            })
          }
        } else if (categoryStep) {
          breadcrumbs.push({
            title: categoryStep.context?.categoryName || "Category",
            href: categoryStep.href,
          })
        } else if (collectionStep) {
          breadcrumbs.push({
            title: collectionStep.context?.collectionTitle || "Collection",
            href: collectionStep.href,
          })
        }

        breadcrumbs.push({
          title: lastProductStep.context?.productTitle || "Product",
          href: lastProductStep.href,
        })
      }

      breadcrumbs.push({
        title: "Cart",
        href: "/cart",
      })

      breadcrumbs.push({
        title: "Checkout",
        href: "/checkout",
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/store")) {
      breadcrumbs.push({
        title: "All Products",
        href: "/store",
        isCurrentPage: true,
      })
    }
    else if (currentPath.includes("/account")) {
      breadcrumbs.push({
        title: "Account",
        href: "/account",
        isCurrentPage: true,
      })
    }
    // Don't add anything for home page - let the Breadcrumb component handle Home

    return breadcrumbs
  }

  return (
    <BreadcrumbContext.Provider
      value={{
        navigationHistory,
        addNavigationStep,
        clearHistory,
        getContextualBreadcrumbs,
      }}
    >
      {children}
    </BreadcrumbContext.Provider>
  )
}

export const useBreadcrumbContext = () => {
  const context = useContext(BreadcrumbContext)
  if (context === undefined) {
    throw new Error("useBreadcrumbContext must be used within a BreadcrumbProvider")
  }
  return context
}