"use client"

import { convertToLocale } from "@lib/util/money"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Button, clx, Heading, Text } from "@medusajs/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import Divider from "@modules/common/components/divider"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

type ShippingProps = {
  cart: HttpTypes.StoreCart
  availableShippingMethods: HttpTypes.StoreCartShippingOption[] | null
}

function formatAddress(address: HttpTypes.StoreCartAddress) {
  if (!address) {
    return ""
  }

  let ret = ""

  if (address.address_1) {
    ret += ` ${address.address_1}`
  }

  if (address.address_2) {
    ret += `, ${address.address_2}`
  }

  if (address.postal_code) {
    ret += `, ${address.postal_code} ${address.city}`
  }

  if (address.country_code) {
    ret += `, ${address.country_code.toUpperCase()}`
  }

  return ret
}

const Shipping: React.FC<ShippingProps> = ({
  cart,
  availableShippingMethods,
}) => {
  const [customShippingMethod, setCustomShippingMethod] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "delivery"

  // Check for custom shipping method selection
  useEffect(() => {
    const checkCustomShippingMethod = async () => {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
        const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
        
        const response = await fetch(`${backendUrl}/store/carts/${cart.id}/shipping-methods`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-publishable-api-key": publishableKey,
          },
        })

        if (response.ok) {
          const result = await response.json()
          if (result.has_selection && result.shipping_selection) {
            setCustomShippingMethod(result.shipping_selection)
          } else {
            setCustomShippingMethod(null)
          }
        }
      } catch (error) {
        console.error("Error checking custom shipping method:", error)
      }
    }

    checkCustomShippingMethod()
  }, [cart.id, isOpen])

  const handleEdit = () => {
    router.push(pathname + "?step=delivery", { scroll: false })
  }

  const handleSubmit = () => {
    router.push(pathname + "?step=payment", { scroll: false })
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  // Check if we have either standard shipping methods OR custom shipping method
  const hasShippingMethodSelected = (cart.shipping_methods?.length ?? 0) > 0 || !!customShippingMethod

  return (
    <div className="bg-white">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-3xl-regular gap-x-2 items-baseline",
            {
              "opacity-50 pointer-events-none select-none":
                !isOpen && !hasShippingMethodSelected,
            }
          )}
        >
          Delivery
          {!isOpen && hasShippingMethodSelected && (
            <CheckCircleSolid />
          )}
        </Heading>
        {!isOpen &&
          cart?.shipping_address &&
          cart?.billing_address &&
          cart?.email && (
            <Text>
              <button
                onClick={handleEdit}
                className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
                data-testid="edit-delivery-button"
              >
                Edit
              </button>
            </Text>
          )}
      </div>
      {isOpen ? (
        <>
          <div className="grid">
            <div className="flex flex-col">
              <span className="font-medium txt-medium text-ui-fg-base">
                Shipping Cost
              </span>
              <span className="mb-4 text-ui-fg-muted txt-medium">
                Shipping cost is calculated automatically based on your address
              </span>
            </div>
            <div data-testid="delivery-options-container">
              <div className="pb-8 md:pt-0 pt-2">
                {/* Show dynamic shipping cost if available */}
                {customShippingMethod?.calculated_shipping_amount ? (
                  <div className="flex items-center justify-between text-small-regular py-4 border rounded-rounded px-8 mb-2 border-ui-border-interactive">
                    <div className="flex items-center gap-x-4">
                      <span className="text-base-regular">
                        🚚 Dynamic Shipping Cost
                      </span>
                      <span className="text-ui-fg-muted text-sm">
                        Calculated via Delhivery API
                      </span>
                    </div>
                    <span className="justify-self-end text-ui-fg-base font-medium">
                      {convertToLocale({
                        amount: customShippingMethod.calculated_shipping_amount,
                        currency_code: cart?.currency_code,
                      })}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-small-regular py-4 border rounded-rounded px-8 mb-2 border-ui-border-base">
                    <div className="flex items-center gap-x-4">
                      <span className="text-base-regular text-ui-fg-muted">
                        📍 Shipping cost will be calculated after setting your address
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <ErrorMessage
              error={error}
              data-testid="delivery-option-error-message"
            />
            <Button
              size="large"
              className="mt"
              onClick={handleSubmit}
              isLoading={false}
              disabled={!cart?.shipping_address}
              data-testid="submit-delivery-option-button"
            >
              Continue to payment
            </Button>
          </div>
        </>
      ) : (
        <div>
          <div className="text-small-regular">
            {hasShippingMethodSelected && (
              <div className="flex flex-col w-1/3">
                <Text className="txt-medium-plus text-ui-fg-base mb-1">
                  Shipping Cost
                </Text>
                <Text className="txt-medium text-ui-fg-subtle">
                  {/* Show dynamic shipping cost */}
                  {customShippingMethod?.calculated_shipping_amount ? (
                    <>
                      Dynamic Shipping{" "}
                      {convertToLocale({
                        amount: customShippingMethod.calculated_shipping_amount,
                        currency_code: cart?.currency_code,
                      })}
                    </>
                  ) : (
                    "Calculated automatically"
                  )}
                </Text>
              </div>
            )}
          </div>
        </div>
      )}
      <Divider className="mt-8" />
    </div>
  )
}

export default Shipping
