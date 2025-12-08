"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ChevronDownMini } from "@medusajs/icons"
import { Text, clx } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { listCollectionsClient } from "@lib/data/client-collections"

type CollectionFilterProps = {
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const CollectionFilter = ({
  setQueryParams,
  "data-testid": dataTestId,
}: CollectionFilterProps) => {
  const searchParams = useSearchParams()
  const [collections, setCollections] = useState<HttpTypes.StoreCollection[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const selectedCollectionId = searchParams.get("collection_id")

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true)
        const { collections: fetchedCollections } = await listCollectionsClient()
        
        // Filter out carousel collections from the filter list
        const filteredCollections = fetchedCollections.filter(collection => {
          const title = collection.title?.toLowerCase() || ""
          const handle = collection.handle?.toLowerCase() || ""
          
          // Exclude carousel collections from filter options
          return !(
            title.includes("carosel") || 
            title.includes("carousel") ||
            handle.includes("carosel") ||
            handle.includes("carousel")
          )
        })
        
        setCollections(filteredCollections)
      } catch (error) {
        console.error("Error fetching collections:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCollections()
  }, [])

  const handleCollectionChange = (collectionId: string) => {
    if (selectedCollectionId === collectionId) {
      // If the same collection is selected, deselect it
      setQueryParams("collection_id", "")
    } else {
      setQueryParams("collection_id", collectionId)
    }
  }

  const selectedCollection = collections.find(col => col.id === selectedCollectionId)

  if (loading) {
    return (
      <div className="flex flex-col gap-y-3">
        <Text className="txt-compact-small-plus text-ui-fg-muted">Collection</Text>
        <div className="animate-pulse">
          <div className="h-4 bg-ui-bg-subtle rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-ui-bg-subtle rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-ui-bg-subtle rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  if (collections.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-3" data-testid={dataTestId}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full"
      >
        <Text className="txt-compact-small-plus text-ui-fg-muted">Collection</Text>
        <ChevronDownMini
          className={clx("transition-transform text-ui-fg-muted", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div className="flex flex-col gap-y-2 max-h-48 overflow-y-auto">
          {/* Clear collection filter option */}
          <button
            onClick={() => handleCollectionChange("")}
            className={clx(
              "text-left text-sm py-1 px-2 rounded hover:bg-ui-bg-subtle transition-colors",
              {
                "text-ui-fg-base font-medium": !selectedCollectionId,
                "text-ui-fg-subtle": selectedCollectionId,
              }
            )}
          >
            All Collections
          </button>

          {collections.map((collection) => (
            <button
              key={collection.id}
              onClick={() => handleCollectionChange(collection.id)}
              className={clx(
                "text-left text-sm py-1 px-2 rounded hover:bg-ui-bg-subtle transition-colors",
                {
                  "text-ui-fg-base font-medium": selectedCollectionId === collection.id,
                  "text-ui-fg-subtle": selectedCollectionId !== collection.id,
                }
              )}
              data-testid="collection-option"
            >
              {collection.title}
            </button>
          ))}
        </div>
      )}

      {/* Show selected collection */}
      {selectedCollection && (
        <div className="text-xs text-ui-fg-subtle">
          Selected: <span className="font-medium">{selectedCollection.title}</span>
        </div>
      )}
    </div>
  )
}

export default CollectionFilter