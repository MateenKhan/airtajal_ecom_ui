"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ChevronDownMini } from "@medusajs/icons"
import { Text, clx, Checkbox } from "@medusajs/ui"

type TagFilterProps = {
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

// Common product tags that might be used in e-commerce
const commonTags = [
  "new arrival",
  "bestseller",
  "sale",
  "featured",
  "trending",
  "limited edition",
  "eco-friendly",
  "handmade",
  "premium",
  "organic",
]

const TagFilter = ({
  setQueryParams,
  "data-testid": dataTestId,
}: TagFilterProps) => {
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const selectedTagsParam = searchParams.get("tags")

  // Initialize state from URL params
  useEffect(() => {
    if (selectedTagsParam) {
      setSelectedTags(selectedTagsParam.split(","))
    } else {
      setSelectedTags([])
    }
  }, [selectedTagsParam])

  const handleTagChange = (tag: string, checked: boolean) => {
    let updatedTags: string[]
    
    if (checked) {
      updatedTags = [...selectedTags, tag]
    } else {
      updatedTags = selectedTags.filter(t => t !== tag)
    }
    
    setSelectedTags(updatedTags)
    
    if (updatedTags.length > 0) {
      setQueryParams("tags", updatedTags.join(","))
    } else {
      setQueryParams("tags", "")
    }
  }

  const handleClearTags = () => {
    setSelectedTags([])
    setQueryParams("tags", "")
  }

  return (
    <div className="flex flex-col gap-y-3" data-testid={dataTestId}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full"
      >
        <Text className="txt-compact-small-plus text-ui-fg-muted">Tags</Text>
        <ChevronDownMini
          className={clx("transition-transform text-ui-fg-muted", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div className="flex flex-col gap-y-3">
          {/* Clear all tags button */}
          {selectedTags.length > 0 && (
            <button
              onClick={handleClearTags}
              className="text-xs text-ui-fg-interactive hover:text-ui-fg-interactive-hover underline text-left"
            >
              Clear all tags
            </button>
          )}

          {/* Tag checkboxes */}
          <div className="flex flex-col gap-y-2 max-h-48 overflow-y-auto">
            {commonTags.map((tag) => (
              <div
                key={tag}
                className="flex items-center gap-x-2 p-1 hover:bg-ui-bg-subtle rounded transition-colors"
              >
                <Checkbox
                  id={`tag-${tag}`}
                  checked={selectedTags.includes(tag)}
                  onCheckedChange={(checked) => 
                    handleTagChange(tag, checked as boolean)
                  }
                  className="h-4 w-4"
                />
                <label
                  htmlFor={`tag-${tag}`}
                  className={clx(
                    "text-sm cursor-pointer capitalize",
                    {
                      "text-ui-fg-base font-medium": selectedTags.includes(tag),
                      "text-ui-fg-subtle": !selectedTags.includes(tag),
                    }
                  )}
                  data-testid="tag-option"
                >
                  {tag}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Show selected tags count */}
      {selectedTags.length > 0 && (
        <div className="text-xs text-ui-fg-subtle">
          {selectedTags.length} tag{selectedTags.length > 1 ? "s" : ""} selected
        </div>
      )}
    </div>
  )
}

export default TagFilter