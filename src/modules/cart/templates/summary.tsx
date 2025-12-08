"use client"

import { Button, Heading } from "@medusajs/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { useEffect, useState } from "react"

type SummaryProps = {
  cart: HttpTypes.StoreCart & {
    promotions: HttpTypes.StorePromotion[]
  }
}

function getCheckoutStep(cart: HttpTypes.StoreCart, hasCustomShipping: boolean = false) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if ((cart?.shipping_methods?.length ?? 0) === 0 && !hasCustomShipping) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const [hasCustomShipping, setHasCustomShipping] = useState(false)

  // Check for custom shipping method
  useEffect(() => {
    const checkCustomShipping = async () => {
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
          setHasCustomShipping(result.has_selection)
        }
      } catch (error) {
        console.error("Error checking custom shipping in cart summary:", error)
      }
    }

    checkCustomShipping()
  }, [cart.id])

  const step = getCheckoutStep(cart, hasCustomShipping)

  return (
    <div className="flex flex-col gap-y-4">
      <Heading level="h2" className="text-[2rem] leading-[2.75rem]">
        Summary
      </Heading>
      <DiscountCode cart={cart} />
      <Divider />
      <CartTotals totals={{...cart, id: cart.id}} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <Button className="w-full h-10">Go to checkout</Button>
      </LocalizedClientLink>
    </div>
  )
}

export default Summary
