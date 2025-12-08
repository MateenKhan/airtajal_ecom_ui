"use client"

import { convertToLocale } from "@lib/util/money"
import React, { useEffect, useState, useCallback } from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    id?: string
  }
  refreshTrigger?: number
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals, refreshTrigger }) => {
  const [customShippingCost, setCustomShippingCost] = useState<number>(0)
  const [isLoadingCustomShipping, setIsLoadingCustomShipping] = useState(false)

  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    id: cartId,
  } = totals

  const checkCustomShippingCost = useCallback(async () => {
    if (!cartId) return

    // Get pincode from product page (session storage)
    const productPagePincode = sessionStorage.getItem('delivery_pincode')
    
    if (!productPagePincode || productPagePincode.length !== 6) {
      setCustomShippingCost(0)
      return
    }
    
    setIsLoadingCustomShipping(true)
    try {
      // Calculate shipping cost using product page pincode
      const originPin = process.env.NEXT_PUBLIC_DELHIVERY_ORIGIN_PINCODE || '500009'
      
      // Get cart items to calculate total weight
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
      
      // First get cart details to calculate weight
      const cartResponse = await fetch(`${backendUrl}/store/carts/${cartId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey,
        },
      })

      if (!cartResponse.ok) {
        throw new Error('Failed to get cart details')
      }

      const cartData = await cartResponse.json()
      const totalQuantity = cartData.cart?.items?.reduce((total: number, item: any) => {
        return total + (item.quantity || 1)
      }, 0) || 1
      
      const totalWeight = totalQuantity * 1000 // 1kg per item
      
      // Calculate shipping cost using API
      const shippingUrl = new URL(`${window.location.origin}/api/shipping-cost`)
      shippingUrl.searchParams.append('d_pin', productPagePincode)
      shippingUrl.searchParams.append('o_pin', originPin)
      shippingUrl.searchParams.append('cgm', totalWeight.toString())
      shippingUrl.searchParams.append('pt', 'Pre-paid')

      const shippingResponse = await fetch(shippingUrl.toString())
      
      if (shippingResponse.ok) {
        const shippingData = await shippingResponse.json()
        const shippingCost = shippingData.shipping_cost
        
        setCustomShippingCost(shippingCost)
        
        // Store in localStorage for future use
        const shippingInfo = {
          cartId: cartId,
          shippingCost: shippingCost,
          pincode: productPagePincode,
          calculatedAt: new Date().toISOString()
        }
        localStorage.setItem('customShippingCost', JSON.stringify(shippingInfo))
        
        setCustomShippingCost(shippingCost)
      } else {
        setCustomShippingCost(0)
      }
    } catch (error) {
      setCustomShippingCost(0)
    } finally {
      setIsLoadingCustomShipping(false)
    }
  }, [cartId])

  useEffect(() => {
    checkCustomShippingCost()
  }, [cartId, refreshTrigger, checkCustomShippingCost])

  // Check for existing pincode on component mount
  useEffect(() => {
    const existingPincode = sessionStorage.getItem('delivery_pincode')
    if (existingPincode && existingPincode.length === 6) {
      checkCustomShippingCost()
    }
  }, [])

  // Listen for shipping cost calculation events
  useEffect(() => {
    const handleShippingUpdate = (event: CustomEvent) => {
      if (event.detail.cartId === cartId && event.detail.shippingCost) {
        setCustomShippingCost(event.detail.shippingCost)
      }
    }

    // Listen for pincode changes
    const handlePincodeUpdate = (event: CustomEvent) => {
      checkCustomShippingCost()
    }

    globalThis.addEventListener('shippingCostCalculated', handleShippingUpdate as EventListener)
    globalThis.addEventListener('pincodeUpdated', handlePincodeUpdate as EventListener)

    return () => {
      globalThis.removeEventListener('shippingCostCalculated', handleShippingUpdate as EventListener)
      globalThis.removeEventListener('pincodeUpdated', handlePincodeUpdate as EventListener)
    }
  }, [cartId])

  const finalShippingAmount = (shipping_subtotal ?? 0) + customShippingCost
  const finalTotal = (total ?? 0) + customShippingCost

  const getShippingDisplay = () => {
    if (isLoadingCustomShipping) {
      return <span className="animate-pulse">Loading...</span>
    }
    if (finalShippingAmount > 0) {
      return (
        <span className="text-green-600 font-medium">
          {convertToLocale({ amount: finalShippingAmount, currency_code })}
        </span>
      )
    }
    return <span className="text-gray-500">Not calculated</span>
  }

  return (
    <div>
      <div className="flex flex-col gap-y-2 txt-medium text-ui-fg-subtle">
        <div className="flex items-center justify-between">
          <span>Subtotal (excl. shipping and taxes)</span>
          <span data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {convertToLocale({ amount: item_subtotal ?? 0, currency_code })}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span>Shipping</span>
            {finalShippingAmount > 0 && (
              <span className="text-xs text-gray-500">
                To: {sessionStorage.getItem('delivery_pincode') || 'N/A'}
              </span>
            )}
          </div>
          <span data-testid="cart-shipping" data-value={finalShippingAmount}>
            {isLoadingCustomShipping ? (
              <span className="animate-pulse">Loading...</span>
            ) : finalShippingAmount > 0 ? (
              <span className="text-green-600 font-medium">
                {convertToLocale({ amount: finalShippingAmount, currency_code })}
              </span>
            ) : (
              <span className="text-gray-500">Enter pincode on product page</span>
            )}
          </span>
        </div>
        
        {!!discount_subtotal && (
          <div className="flex items-center justify-between">
            <span>Discount</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{convertToLocale({ amount: discount_subtotal ?? 0, currency_code })}
            </span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span className="flex gap-x-1 items-center">Taxes</span>
          <span data-testid="cart-taxes" data-value={tax_total || 0}>
            {convertToLocale({ amount: tax_total ?? 0, currency_code })}
          </span>
        </div>
      </div>
      
      <div className="h-px w-full border-b border-gray-200 my-4" />
      
      <div className="flex items-center justify-between text-ui-fg-base mb-2 txt-medium">
        <span>Total</span>
        <span
          className="txt-xlarge-plus"
          data-testid="cart-total"
          data-value={finalTotal}
        >
          {isLoadingCustomShipping ? (
            <span className="animate-pulse">Loading...</span>
          ) : (
            <span className={finalShippingAmount > 0 ? "text-green-600 font-bold" : ""}>
              {convertToLocale({ amount: finalTotal, currency_code })}
            </span>
          )}
        </span>
      </div>
      
      <div className="h-px w-full border-b border-gray-200 mt-4" />
    </div>
  )
}

export default CartTotals
