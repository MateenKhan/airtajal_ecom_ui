"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState, useEffect } from "react"
import Search from "@modules/common/icons/search"
import X from "@modules/common/icons/x"

type SearchInputProps = {
  placeholder?: string
  className?: string
}

const SearchInput = ({ 
  placeholder = "Search products...", 
  className = "" 
}: SearchInputProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")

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
  }

  const handleClear = () => {
    setSearchQuery("")
    handleSearch("")
  }

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="relative">
        <Search 
          size="20" 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle" 
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-ui-border-base rounded-md bg-ui-bg-field hover:bg-ui-bg-field-hover focus:outline-none focus:ring-2 focus:ring-ui-border-interactive focus:border-transparent text-ui-fg-base placeholder:text-ui-fg-subtle"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-ui-fg-subtle hover:text-ui-fg-base"
          >
            <X size="16" />
          </button>
        )}
      </div>
    </form>
  )
}

export default SearchInput