import { HttpTypes } from "@medusajs/types"
import CollectionCard from "@modules/home/components/collection-card"

export default async function FeaturedProducts({
  collections,
  region,
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  return (
    <div className="content-container py-12">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Fashion's Top Deals
        </h2>
      </div>
      <div className="grid grid-cols-2 small:grid-cols-2 medium:grid-cols-4 gap-4 small:gap-6">
        {collections.map((collection) => (
          <CollectionCard
            key={collection.id}
            collection={collection}
          />
        ))}
      </div>
    </div>
  )
}
