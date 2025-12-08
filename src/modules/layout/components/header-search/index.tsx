"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState, useEffect } from "react"
import Search from "@modules/common/icons/search"
import X from "@modules/common/icons/x"
import Modal from "@modules/common/components/modal"
import { Button } from "@medusajs/ui"

const HeaderSearch = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")
  const [isVisible, setIsVisible] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)

  // Check if current page is store page
  useEffect(() => {
    setIsVisible(pathname.includes('/store'))
  }, [pathname])

  // Initialize search query from URL params
  useEffect(() => {
    const query = searchParams.get("q") || ""
    setSearchQuery(query)
  }, [searchParams])

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(name, value)
        // Reset to first page when searching
        params.delete("page")
      } else {
        params.delete(name)
      }
      return params.toString()
    },
    [searchParams]
  )

  const handleSearch = (value: string) => {
    const query = createQueryString("q", value)
    router.push(`${pathname}?${query}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(searchQuery)
    setIsMobileSearchOpen(false)
  }

  const handleClear = () => {
    setSearchQuery("")
    handleSearch("")
  }

  const handleMobileSearchToggle = () => {
    setIsMobileSearchOpen(!isMobileSearchOpen)
  }

  const closeMobileSearch = () => {
    setIsMobileSearchOpen(false)
  }

  if (!isVisible) {
    return null
  }

  return (
    <>
      {/* Desktop Search - visible on medium screens and up */}
      <form onSubmit={handleSubmit} className="hidden medium:block">
        <div className="relative">
          <Search 
            size="18" 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle" 
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-64 pl-9 pr-8 py-1.5 text-sm border border-ui-border-base rounded-md bg-ui-bg-field hover:bg-ui-bg-field-hover focus:outline-none focus:ring-1 focus:ring-ui-border-interactive focus:border-transparent text-ui-fg-base placeholder:text-ui-fg-subtle"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle hover:text-ui-fg-base"
            >
              <X size="14" />
            </button>
          )}
        </div>
      </form>

      {/* Mobile Search Button - visible on small screens */}
      <button
        onClick={handleMobileSearchToggle}
        className="flex medium:hidden items-center justify-center p-2 hover:bg-ui-bg-subtle rounded-md transition-colors"
        aria-label="Search products"
        data-testid="mobile-search-button"
      >
        <Search size="18" className="text-ui-fg-subtle hover:text-ui-fg-base" />
      </button>

      {/* Mobile Search Modal */}
      <Modal
        isOpen={isMobileSearchOpen}
        close={closeMobileSearch}
        size="medium"
        search={true}
        data-testid="mobile-search-modal"
      >
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-auto mt-20">
          <Modal.Title>
            <span className="text-large-semi">Search Products</span>
          </Modal.Title>
          
          <Modal.Body>
            <form onSubmit={handleSubmit} className="w-full">
              <div className="relative mb-6">
                <Search 
                  size="18" 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle z-10" 
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-8 py-3 text-base border border-ui-border-base rounded-md bg-ui-bg-field hover:bg-ui-bg-field-hover focus:outline-none focus:ring-2 focus:ring-ui-border-interactive focus:border-transparent text-ui-fg-base placeholder:text-ui-fg-subtle"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle hover:text-ui-fg-base z-10"
                  >
                    <X size="16" />
                  </button>
                )}
              </div>
            </form>
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              variant="secondary"
              onClick={closeMobileSearch}
              className="mr-2"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleSubmit}
              disabled={!searchQuery.trim()}
            >
              Search
            </Button>
          </Modal.Footer>
        </div>
      </Modal>
    </>
  )
}

export default HeaderSearch