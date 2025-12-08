"use client"

import { setAddresses } from "@lib/data/cart"
import compareAddresses from "@lib/util/compare-addresses"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text, useToggleState } from "@medusajs/ui"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState, useState, useTransition } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const calculateShippingCost = async (cart: HttpTypes.StoreCart) => {
  // Get pincode from product details page (session storage)
  const productPagePincode = sessionStorage.getItem('delivery_pincode')
  
  if (!productPagePincode || productPagePincode.length !== 6 || !cart?.id) {
    console.log('⚠️ No valid pincode found, skipping shipping calculation')
    return
  }

  const totalQuantity = cart?.items?.reduce((total, item) => {
    return total + (item.quantity || 1)
  }, 0) || 1
  
  const totalWeight = totalQuantity * 1000 // 1kg per item
  
  // Call shipping cost API using pincode from product page
  const originPin = process.env.NEXT_PUBLIC_DELHIVERY_ORIGIN_PINCODE || '500009'
  const apiUrl = new URL(`${globalThis.location.origin}/api/shipping-cost`)
  apiUrl.searchParams.append('d_pin', productPagePincode)
  apiUrl.searchParams.append('o_pin', originPin)
  apiUrl.searchParams.append('cgm', totalWeight.toString())
  apiUrl.searchParams.append('pt', 'Pre-paid')
  
  try {
    console.log('🚚 Calculating shipping cost...')
    const response = await fetch(apiUrl.toString())
    
    if (response.ok) {
      const data = await response.json()
      const shippingCost = data.shipping_cost
      
      console.log('✅ Shipping cost calculated:', shippingCost)
      
      // Store shipping cost in localStorage
      const shippingInfo = {
        cartId: cart.id,
        shippingCost: shippingCost,
        pincode: productPagePincode,
        calculatedAt: new Date().toISOString()
      }
      
      localStorage.setItem('customShippingCost', JSON.stringify(shippingInfo))
      
      // Update backend with custom shipping cost
      try {
        const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000'
        const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ''
        
        const backendResponse = await fetch(`${backendUrl}/store/carts/${cart.id}/update-with-custom-shipping`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-publishable-api-key': publishableKey,
          },
          body: JSON.stringify({
            shipping_cost: shippingCost,
            shipping_details: data.breakdown,
            calculation_method: 'delhivery_api'
          })
        })
        
        if (backendResponse.ok) {
          const backendData = await backendResponse.json()
          console.log('✅ Backend updated with shipping cost:', backendData)
        } else {
          console.warn('⚠️ Backend update failed:', backendResponse.status)
        }
      } catch (backendError) {
        console.error('❌ Backend update error:', backendError)
      }
      
      // Dispatch event to update cart totals immediately
      const event = new CustomEvent('shippingCostCalculated', {
        detail: shippingInfo
      })
      globalThis.dispatchEvent(event)
      
      console.log('✅ Shipping cost stored in localStorage')
    } else {
      console.error('❌ Shipping API failed:', response.status)
    }
  } catch (error) {
    console.error('❌ Error calculating shipping cost:', error)
  }
}

const ShippingAddressDisplay = ({
  address,
}: {
  address: HttpTypes.StoreAddAddress
}) => {
  return (
    <>
      <div className="font-medium">
        {address.first_name} {address.last_name}
      </div>
      <div>
        {address.address_1}
        {address.address_2 && `, ${address.address_2}`}
      </div>
      <div>
        {address.city}, {address.postal_code}
      </div>
      <div>
        {address.province && `${address.province}, `}
        {address.country_code?.toUpperCase()}
      </div>
    </>
  )
}

const BillingAddressDisplay = ({
  cart,
  sameAsBilling,
}: {
  cart: HttpTypes.StoreCart
  sameAsBilling: boolean
}) => {
  if (sameAsBilling) {
    return (
      <div className="italic">
        Same as shipping address
      </div>
    )
  }

  if (cart.billing_address) {
    return <ShippingAddressDisplay address={cart.billing_address} />
  }

  return (
    <div className="italic">No billing address</div>
  )
}

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Heading
            level="h2"
            className="text-xl sm:text-2xl lg:text-3xl font-semibold text-gray-900"
          >
            Shipping Address
          </Heading>
          {!isOpen && cart?.shipping_address && (
            <div className="flex items-center justify-center w-6 h-6 bg-green-100 rounded-full">
              <CheckCircleSolid className="w-4 h-4 text-green-600" />
            </div>
          )}
        </div>
        {!isOpen && cart?.shipping_address && (
          <button
            onClick={handleEdit}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            data-testid="edit-address-button"
          >
            Edit
          </button>
        )}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {isOpen ? (
          <form className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
              <ShippingAddress
                customer={customer}
                checked={sameAsBilling}
                onChange={toggleSameAsBilling}
                cart={cart}
              />
            </div>

            {!sameAsBilling && (
              <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
                <Heading
                  level="h3"
                  className="text-lg sm:text-xl font-semibold text-gray-900 mb-4"
                >
                  Billing address
                </Heading>

                <BillingAddress cart={cart} />
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={async () => {
                  setIsCalculating(true)
                  
                try {
                  // Calculate shipping cost and wait for it to complete
                  await calculateShippingCost(cart!)
                  
                  // Small delay to ensure backend has processed the shipping cost
                  await new Promise(resolve => setTimeout(resolve, 300))
                  
                  // Get form data
                  const form = document.querySelector('form') as HTMLFormElement
                  const formData = new FormData(form)
                  
                  // Call the server action inside startTransition
                  startTransition(() => {
                    formAction(formData)
                  })
                  // Re-enable button in case validation fails and we stay on this step
                  setIsCalculating(false)
                } catch (error) {
                  console.error('Error during submission:', error)
                  setIsCalculating(false)
                }
                }}
                disabled={isCalculating || isPending}
                className="w-full sm:w-auto px-6 py-3 bg-black text-white rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="submit-address-button"
              >
                {isCalculating ? 'Calculating shipping...' : isPending ? 'Submitting...' : 'Continue to payment'}
              </button>
              <div className="mt-4">
                <ErrorMessage error={message} data-testid="address-error-message" />
              </div>
            </div>
          </form>
        ) : (
          <div>
            {cart?.shipping_address ? (
              <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
                {/* Mobile: Stack vertically, Desktop: Side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                  {/* Shipping Address */}
                  <div className="space-y-2" data-testid="shipping-address-summary">
                    <Text className="text-sm font-semibold text-gray-900">
                      Shipping Address
                    </Text>
                    <div className="space-y-1 text-sm text-gray-600">
                      <ShippingAddressDisplay address={cart.shipping_address} />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-2" data-testid="shipping-contact-summary">
                    <Text className="text-sm font-semibold text-gray-900">
                      Contact
                    </Text>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div>{cart.email}</div>
                      {cart.shipping_address.phone && (
                        <div>{cart.shipping_address.phone}</div>
                      )}
                    </div>
                  </div>

                  {/* Billing Address */}
                  <div className="space-y-2" data-testid="billing-address-summary">
                    <Text className="text-sm font-semibold text-gray-900">
                      Billing Address
                    </Text>
                    <div className="space-y-1 text-sm text-gray-600">
                      {cart && (
                        <BillingAddressDisplay
                          cart={cart}
                          sameAsBilling={sameAsBilling}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Addresses
