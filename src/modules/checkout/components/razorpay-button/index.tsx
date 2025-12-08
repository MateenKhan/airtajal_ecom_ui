"use client"

import { Button } from "@medusajs/ui"
import { useState, useEffect } from "react"
import { initiatePaymentSession } from "@lib/data/cart"
import { getStoreName } from "@lib/config/brand"

interface RazorpayButtonProps {
  cart: any
  onPaymentComplete: (paymentData: any) => void
  onPaymentError: (error: string) => void
  disabled?: boolean
}

declare global {
  interface Window {
    Razorpay: any
  }
}

const RazorpayButton: React.FC<RazorpayButtonProps> = ({
  cart,
  onPaymentComplete,
  onPaymentError,
  disabled = false,
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [customShippingAmount, setCustomShippingAmount] = useState<number>(0)

  const cleanupCartData = (cartId: string) => {
    try {
      localStorage.removeItem('customShippingCost')
      sessionStorage.removeItem('razorpay_payment_data')

      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.includes(cartId)) {
          keysToRemove.push(key)
        }
      }

      keysToRemove.forEach(key => localStorage.removeItem(key))

      console.log("✅ Cart cleanup completed")
      return true
    } catch (error) {
      console.error("❌ Cart cleanup failed:", error)
      return false
    }
  }

  useEffect(() => {
    const checkCustomShippingAmount = async () => {
      let shippingFound = false

      try {
        const storedShipping = localStorage.getItem('customShippingCost')
        if (storedShipping) {
          const shippingData = JSON.parse(storedShipping)
          if (shippingData.cartId === cart.id && shippingData.shippingCost) {
            setCustomShippingAmount(shippingData.shippingCost)
            shippingFound = true
          }
        }
      } catch {
        // Continue to backend check
      }

      if (shippingFound) return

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
          // Use shipping_cost from the response (new format) or calculated_shipping_amount (legacy)
          const customAmount = result.shipping_cost || result.calculated_shipping_amount || 0
          setCustomShippingAmount(customAmount)
        } else {
          setCustomShippingAmount(0)
        }
      } catch (error_) {
        // Backend fetch failed, use default
        const _err = error_
        setCustomShippingAmount(0)
      }
    }

    checkCustomShippingAmount()

    const handleShippingUpdate = (event: CustomEvent) => {
      if (event.detail && event.detail.cartId === cart.id && event.detail.shippingCost) {
        setCustomShippingAmount(event.detail.shippingCost)
      } else {
        checkCustomShippingAmount()
      }
    }

    const handleGenericShippingUpdate = () => {
      checkCustomShippingAmount()
    }

    globalThis.addEventListener('shippingMethodUpdated', handleGenericShippingUpdate)
    globalThis.addEventListener('shippingCostCalculated', handleShippingUpdate as EventListener)
    return () => {
      globalThis.removeEventListener('shippingMethodUpdated', handleGenericShippingUpdate)
      globalThis.removeEventListener('shippingCostCalculated', handleShippingUpdate as EventListener)
    }
  }, [cart.id])

  const ensurePaymentSession = async () => {
    let paymentSession = cart.payment_collection?.payment_sessions?.find(
      (session: any) => session.provider_id === "razorpay" || session.provider_id === "pp_razorpay_razorpay"
    )

    if (!paymentSession) {
      try {
        const result = await initiatePaymentSession(cart, { provider_id: "razorpay" })

        if (result.payment_collection?.payment_sessions) {
          const newSession = result.payment_collection.payment_sessions.find(
            (session: any) => session.provider_id === "razorpay" || session.provider_id === "pp_razorpay_razorpay"
          )
          if (newSession) return newSession.provider_id
        }
        return "razorpay"
      } catch (error_) {
        const _err = error_
        throw new Error("Failed to initialize payment session. Please try again.")
      }
    }

    return paymentSession.provider_id
  }

  const getLatestShippingAmount = async () => {
    // Try localStorage first (same approach as CartTotals)
    try {
      const storedShipping = localStorage.getItem('customShippingCost')
      if (storedShipping) {
        const shippingData = JSON.parse(storedShipping)

        if (shippingData.cartId === cart.id && shippingData.shippingCost) {
          setCustomShippingAmount(shippingData.shippingCost)
          return shippingData.shippingCost
        }
      }
    } catch (error_) {
      const _err = error_
      // localStorage parsing failed, try backend
    }

    // Fallback to backend check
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
        // Use shipping_cost from the response (new format) or calculated_shipping_amount (legacy)
        const amount = result.shipping_cost || result.calculated_shipping_amount || 0
        setCustomShippingAmount(amount)
        return amount
      }
    } catch (error_) {
      const _err = error_
      // Backend fetch failed, use existing amount
    }

    return customShippingAmount
  }

  const getPaymentSession = async () => {
    let paymentSession = cart.payment_collection?.payment_sessions?.find(
      (session: any) => session.provider_id === "razorpay" || session.provider_id === "pp_razorpay_razorpay"
    )

    if (!paymentSession) {
      await new Promise(resolve => setTimeout(resolve, 1000))

      try {
        const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
        const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

        const cartResponse = await fetch(`${backendUrl}/store/carts/${cart.id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-publishable-api-key": publishableKey,
          },
        })

        if (cartResponse.ok) {
          const cartData = await cartResponse.json()
          paymentSession = cartData.cart?.payment_collection?.payment_sessions?.find(
            (session: any) => session.provider_id === "razorpay" || session.provider_id === "pp_razorpay_razorpay"
          )
        }
      } catch (error_) {
        const _err = error_
        // Backend fetch failed, continue with existing session
      }
    }

    if (!paymentSession) {
      throw new Error("Payment session not found. Please refresh and try again.")
    }

    return paymentSession
  }

  // Calculate final amount using the EXACT same method as CartTotals
  const calculateFinalAmount = (customShipping: number) => {
    // Match CartTotals calculation exactly:
    // finalTotal = (total ?? 0) + customShippingCost
    const cartTotal = cart.total ?? 0
    const finalAmount = cartTotal + customShipping
    return finalAmount
  }

  const handlePayment = async () => {
    console.log("🔍 Initiating payment for cart:", cart.id)
    setIsLoading(true)

    try {
      await ensurePaymentSession()
      const latestCustomShipping = await getLatestShippingAmount()
      let paymentSession = await getPaymentSession()

      // Use the same calculation method as CartTotals for consistency
      const finalAmount = calculateFinalAmount(latestCustomShipping)

      // Log discount information if present
      const hasDiscount = (cart.discount_subtotal ?? 0) > 0
      const discountAmount = cart.discount_subtotal ?? 0
      const itemSubtotal = cart.item_subtotal ?? 0

      console.log("💰 Payment amount:", {
        cart_total: cart.total ?? 0,
        discount: discountAmount,
        shipping: latestCustomShipping,
        final: finalAmount
      })

      if (hasDiscount) {
        const discountPercent = itemSubtotal > 0 ? Math.round((discountAmount / itemSubtotal) * 100) : 0
        console.log(`✨ Discount applied: ₹${discountAmount} (${discountPercent}% off)`)
      }

      const sessionAmountInRupees = (paymentSession.amount || 0) / 100
      const amountDifference = Math.abs(sessionAmountInRupees - finalAmount)

      if (amountDifference > 0.01) {
        console.log("🔄 Amount mismatch - creating new order")

        const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
        const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

        try {
          const response = await fetch(`${backendUrl}/store/carts/${cart.id}/razorpay-order`, {
            method: 'POST',
            headers: {
              "Content-Type": "application/json",
              "x-publishable-api-key": publishableKey,
            },
            body: JSON.stringify({
              custom_shipping_cost: latestCustomShipping
            }),
          })

          if (response.ok) {
            const orderData = await response.json()
            paymentSession.data = orderData.order
            paymentSession.amount = orderData.order.amount

            console.log("✅ New order created:", orderData.order.id, `(₹${orderData.order.amount / 100})`)
          } else {
            console.warn("⚠️ Failed to create new order, using existing session")
          }
        } catch (error) {
          console.error("❌ Error creating new order:", error)
        }
      }

      if (finalAmount <= 0) {
        throw new Error("Invalid payment amount. Please refresh and try again.")
      }

      if (finalAmount > 10000000) {
        throw new Error("Payment amount too large. Please contact support.")
      }

      if (hasDiscount && itemSubtotal > 0) {
        const discountPercent = (discountAmount / itemSubtotal) * 100
        if (discountPercent > 50) {
          console.warn(`⚠️ Large discount: ${discountPercent.toFixed(1)}%`)
        }
      }

      if (!(globalThis as any).Razorpay) {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.async = true
        document.body.appendChild(script)

        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = reject
        })
      }

      const orderData = paymentSession.data

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_Raj11pu3R1JEFW",
        order_id: orderData.id, // This is critical - links payment to the order
        amount: orderData.amount, // Use the order amount (Razorpay will use this anyway)
        currency: orderData.currency || 'INR',
        name: getStoreName(),
        description: `Order for Cart ${cart.id} (₹${finalAmount.toFixed(2)})`,
        notes: {
          cart_id: cart.id,
          final_amount_rupees: finalAmount,
          custom_shipping: latestCustomShipping,
          cart_total: cart.total || 0,
          cart_subtotal: cart.item_subtotal || 0,
          cart_shipping_subtotal: cart.shipping_subtotal || 0,
        },
        handler: async function (response: any) {
          console.log("✅ Payment completed:", response.razorpay_payment_id)

          // Add shipping method to cart
          if (latestCustomShipping > 0) {
            try {
              const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
              const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

              await fetch(`${backendUrl}/store/carts/${cart.id}/add-custom-shipping-method`, {
                method: 'POST',
                headers: {
                  "Content-Type": "application/json",
                  "x-publishable-api-key": publishableKey,
                },
                body: JSON.stringify({
                  shipping_amount: latestCustomShipping
                })
              })
              console.log('✅ Shipping method added to cart')
            } catch (error) {
              console.error("⚠️ Failed to add shipping method:", error)
            }
          }

          // Place order immediately after payment
          try {
            console.log('🔄 Placing order after payment completion')
            
            const paymentData = {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              final_amount: finalAmount,
              custom_shipping_amount: latestCustomShipping,
            }

            // Import placeOrder function
            const { placeOrder } = await import("@lib/data/cart")
            
            const result = await placeOrder(cart.id, paymentData)
            
            console.log('✅ Order placed successfully:', result)
            
            // Clean up browser storage
            if (typeof window !== 'undefined') {
              sessionStorage.removeItem('razorpay_payment_data')
              localStorage.removeItem('customShippingCost')
            }
            
            // Redirect to orders page
            if (result?.type === "order" && result.order?.id) {
              const orderId = result.order.id
              const countryCode = result.countryCode || cart.shipping_address?.country_code?.toLowerCase() || 'in'
              
              console.log('🔀 Redirecting to order page:', orderId)
              window.location.href = `/${countryCode}/account/orders/${orderId}`
            } else {
              // Fallback to orders list
              const countryCode = cart.shipping_address?.country_code?.toLowerCase() || 'in'
              window.location.href = `/${countryCode}/account/orders`
            }
          } catch (error) {
            console.error("❌ Error placing order:", error)
            onPaymentError("Order placement failed. Please contact support.")
          }
        },
        prefill: {
          name: `${cart.billing_address?.first_name || ""} ${cart.billing_address?.last_name || ""}`.trim(),
          email: cart.email,
          contact: cart.billing_address?.phone,
        },
        theme: {
          color: "#000000",
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false)
          },
        },
      }

      console.log("🚀 Opening Razorpay checkout")

      const rzp = new (globalThis as any).Razorpay(options)
      rzp.on("payment.failed", function (response: any) {
        console.error("❌ Payment failed:", response.error.description)
        onPaymentError(response.error.description)
        setIsLoading(false)
      })

      rzp.open()
    } catch (error: any) {
      console.error("❌ Payment initiation failed:", error.message)
      onPaymentError(error.message || "Payment initiation failed")
      setIsLoading(false)
    }
  }

  // Calculate final amount for display - same method as used for payment
  const displayAmount = calculateFinalAmount(customShippingAmount)

  return (
    <Button
      onClick={handlePayment}
      disabled={disabled}
      isLoading={isLoading}
      className="w-full"
      size="large"
    >
      Pay ₹{displayAmount.toFixed(2)} with Razorpay
    </Button>
  )
}

export default RazorpayButton
