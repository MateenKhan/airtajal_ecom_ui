"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { cn } from "@lib/util/cn"

export interface BreadcrumbItem {
  title: string
  href?: string
  isCurrentPage?: boolean
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
  showHome?: boolean
  separator?: React.ReactNode
}

// Simple SVG icons
const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)

const HomeIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
  </svg>
)

const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  className,
  showHome = true,
  separator,
}) => {
  const allItems = showHome
    ? [{ title: "Home", href: "/" }, ...items]
    : items

  const defaultSeparator = (
    <ChevronRightIcon className="h-4 w-4 text-ui-fg-muted" />
  )

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex items-center space-x-2 text-sm text-ui-fg-subtle py-4",
        className
      )}
    >
      <ol className="flex items-center space-x-2">
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1
          const isHome = index === 0 && showHome

          return (
            <li key={index} className="flex items-center space-x-2">
              {index > 0 && (
                <span className="flex-shrink-0" aria-hidden="true">
                  {separator || defaultSeparator}
                </span>
              )}
              
              {item.href && !item.isCurrentPage ? (
                <LocalizedClientLink
                  href={item.href}
                  className={cn(
                    "hover:text-ui-fg-base transition-colors duration-200 flex items-center",
                    isHome && "flex items-center space-x-1",
                    isLast && "text-ui-fg-base font-medium"
                  )}
                >
                  {isHome && (
                    <HomeIcon className="h-4 w-4 mr-1" />
                  )}
                  {item.title}
                </LocalizedClientLink>
              ) : (
                <span
                  className={cn(
                    "flex items-center",
                    isHome && "space-x-1",
                    isLast || item.isCurrentPage
                      ? "text-ui-fg-base font-medium"
                      : "text-ui-fg-subtle"
                  )}
                  aria-current={isLast || item.isCurrentPage ? "page" : undefined}
                >
                  {isHome && (
                    <HomeIcon className="h-4 w-4 mr-1" />
                  )}
                  {item.title}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default Breadcrumb