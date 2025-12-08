"use client"

import { Heading } from "@medusajs/ui"
import { useEffect, useState } from "react"

import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"

const CheckoutSummary = ({ cart }: { cart: any }) => {
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Listen for shipping method changes
  useEffect(() => {
    const handleShippingUpdate = () => {
      setRefreshTrigger(prev => prev + 1)
    }

    const handleShippingCostCalculated = () => {
      setRefreshTrigger(prev => prev + 1)
    }

    // Listen for custom events from shipping component
    globalThis.addEventListener('shippingMethodUpdated', handleShippingUpdate)
    globalThis.addEventListener('shippingCostCalculated', handleShippingCostCalculated)
    
    // Backup refresh trigger for safety net
    const backupInterval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1)
    }, 10000) // Every 10 seconds as backup only

    return () => {
      globalThis.removeEventListener('shippingMethodUpdated', handleShippingUpdate)
      globalThis.removeEventListener('shippingCostCalculated', handleShippingCostCalculated)
      clearInterval(backupInterval)
    }
  }, [])

  return (
    <div className="sticky top-0 flex flex-col-reverse small:flex-col gap-y-8 py-8 small:py-0 ">
      <div className="w-full bg-white flex flex-col">
        <Divider className="my-6 small:hidden" />
        <Heading
          level="h2"
          className="flex flex-row text-3xl-regular items-baseline"
        >
          In your Cart
        </Heading>
        <Divider className="my-6" />
        <CartTotals totals={{...cart, id: cart.id}} refreshTrigger={refreshTrigger} />
        <ItemsPreviewTemplate cart={cart} />
        <div className="my-6">
          <DiscountCode cart={cart} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
