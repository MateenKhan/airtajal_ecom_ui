import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProtectedProductActions from "@modules/products/components/product-actions/protected-product-actions"

/**
 * Fetches real time pricing for a product and renders the protected product actions component.
 * This version includes pincode validation and shipping cost calculation.
 */
export default async function ProductActionsWrapper({
  id,
  region,
}: {
  id: string
  region: HttpTypes.StoreRegion
}) {
  const product = await listProducts({
    queryParams: { id: [id] },
    regionId: region.id,
  }).then(({ response }) => response.products[0])

  if (!product) {
    return null
  }

  return <ProtectedProductActions product={product} region={region} />
}
