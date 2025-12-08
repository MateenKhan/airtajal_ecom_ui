import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { Text } from "@medusajs/ui"

type CollectionCardProps = {
  collection: HttpTypes.StoreCollection
  discountText?: string
}

export default function CollectionCard({
  collection,
  discountText,
}: CollectionCardProps) {
  return (
    <LocalizedClientLink
      href={`/collections/${collection.handle}`}
      className="group block"
    >
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden h-full flex flex-col cursor-pointer">
        {/* Collection Name at the top */}
        <div className="p-4 pb-2">
          <Text className="text-lg font-bold text-gray-900 text-center">
            {collection.title}
          </Text>
        </div>

        {/* Mosaic images from products in this collection */}
        {Array.isArray(collection.products) && collection.products.length > 0 ? (
          <div className="w-full bg-gray-100">
            <div className="grid grid-cols-2 gap-[2px]">
              {collection.products.slice(0, 4).map((p) => (
                <div key={p.id} className="relative">
                  <Thumbnail
                    thumbnail={p.thumbnail}
                    images={p.images}
                    size="square"
                    className="!p-0"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full aspect-[4/3] bg-gray-100" />
        )}
      </div>
    </LocalizedClientLink>
  )
}

