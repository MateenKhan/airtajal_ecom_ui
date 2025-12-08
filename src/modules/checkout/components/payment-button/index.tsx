"use client"

import { isManual, isStripe, isRazorpay } from "@lib/constants"
import { placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import React, { useState } from "react"
import ErrorMessage from "../error-message"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  // Check if custom shipping is available (from localStorage or sessionStorage)
  const hasCustomShipping = typeof window !== 'undefined' &&
    (localStorage.getItem('customShippingCost') ||
      sessionStorage.getItem('razorpay_payment_data'))

  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    ((cart.shipping_methods?.length ?? 0) < 1 && !hasCustomShipping)

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripe(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isRazorpay(paymentSession?.provider_id):
      return (
        <RazorpayPaymentButton
          cart={cart}
          notReady={notReady}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton notReady={notReady} data-testid={dataTestId} />
      )
    default:
      return <Button disabled>Select a payment method</Button>
  }
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const card = elements?.getElement("card")

  const session = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    setSubmitting(true)

    if (!stripe || !elements || !card || !cart) {
      setSubmitting(false)
      return
    }

    await stripe
      .confirmCardPayment(session?.data.client_secret as string, {
        payment_method: {
          card: card,
          billing_details: {
            name:
              cart.billing_address?.first_name +
              " " +
              cart.billing_address?.last_name,
            address: {
              city: cart.billing_address?.city ?? undefined,
              country: cart.billing_address?.country_code ?? undefined,
              line1: cart.billing_address?.address_1 ?? undefined,
              line2: cart.billing_address?.address_2 ?? undefined,
              postal_code: cart.billing_address?.postal_code ?? undefined,
              state: cart.billing_address?.province ?? undefined,
            },
            email: cart.email,
            phone: cart.billing_address?.phone ?? undefined,
          },
        },
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
          }

          setErrorMessage(error.message || null)
          return
        }

        if (
          (paymentIntent && paymentIntent.status === "requires_capture") ||
          paymentIntent.status === "succeeded"
        ) {
          return onPaymentCompleted()
        }

        return
      })
  }

  return (
    <>
      <Button
        disabled={disabled || notReady}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        Place order
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const RazorpayPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Check if we have Razorpay payment data stored from the payment step
  const hasRazorpayData = typeof window !== 'undefined' &&
    sessionStorage.getItem('razorpay_payment_data')

  const onPaymentCompleted = async (paymentData?: any) => {
    try {
      console.log('🔄 Razorpay Order Placement - Calling placeOrder')
      const result = await placeOrder(cart.id, paymentData)
      
      console.log('✅ Razorpay Order Placement - Order placed successfully:', {
        has_result: !!result,
        result_type: result?.type
      })
      
      // Clear browser storage
      if (typeof window !== 'undefined') {
        console.log('🧹 Razorpay Order Placement - Cleaning up browser storage')
        
        // Remove Razorpay payment data from sessionStorage
        sessionStorage.removeItem('razorpay_payment_data')
        
        // Remove custom shipping cost from localStorage
        localStorage.removeItem('customShippingCost')
        
        console.log('✅ Razorpay Order Placement - Browser storage cleaned')
      }
      
      // Extract order details and redirect
      if (result?.type === "order" && result.order?.id) {
        const orderId = result.order.id
        const countryCode = result.countryCode || 'in'
        
        console.log('🔀 Razorpay Order Placement - Redirecting to order page:', {
          order_id: orderId,
          country_code: countryCode
        })
        
        // Redirect to order page in account
        window.location.href = `/${countryCode}/account/orders/${orderId}`
      } else {
        console.warn('⚠️ Razorpay Order Placement - Order data incomplete, redirecting to orders list')
        
        // Fallback to generic orders page
        const countryCode = cart.shipping_address?.country_code?.toLowerCase() || 'in'
        window.location.href = `/${countryCode}/account/orders`
      }
    } catch (err: any) {
      console.error('❌ Razorpay Order Placement - Error:', err)
      setErrorMessage(err.message)
      setSubmitting(false)
    }
  }

  const handlePayment = async () => {
    setSubmitting(true)

    console.log('🔍 Razorpay Order Placement - Starting order placement')

    try {
      // Verify payment data exists
      if (typeof window === 'undefined') {
        throw new Error('Window not available')
      }

      const paymentDataStr = sessionStorage.getItem('razorpay_payment_data')
      if (!paymentDataStr) {
        throw new Error('No Razorpay payment data found. Please complete the payment first.')
      }

      const paymentData = JSON.parse(paymentDataStr)
      console.log('📥 Razorpay Order Placement - Payment data verified:', {
        has_payment_id: !!paymentData.razorpay_payment_id,
        has_order_id: !!paymentData.razorpay_order_id,
        has_signature: !!paymentData.razorpay_signature
      })

      // Add shipping method to cart so it can be completed
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 'http://localhost:9000'
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ''

      console.log('🚚 Razorpay Order Placement - Adding shipping method to cart')

      // Get shipping amount from payment data or localStorage
      const shippingAmount = paymentData.custom_shipping_amount || 0

      // Also try localStorage as fallback
      let finalShippingAmount = shippingAmount
      if (!finalShippingAmount) {
        try {
          const storedShipping = localStorage.getItem('customShippingCost')
          if (storedShipping) {
            const shippingData = JSON.parse(storedShipping)
            if (shippingData.cartId === cart.id) {
              finalShippingAmount = shippingData.shippingCost || 0
            }
          }
        } catch (e) {
          // Ignore localStorage errors
        }
      }

      console.log('📦 Razorpay Order Placement - Shipping amount:', finalShippingAmount)

      try {
        await fetch(`${backendUrl}/store/carts/${cart.id}/add-custom-shipping-method`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-publishable-api-key': publishableKey,
          },
          body: JSON.stringify({
            shipping_amount: finalShippingAmount
          })
        })
        console.log('✅ Razorpay Order Placement - Shipping method added')
      } catch (error) {
        console.warn('⚠️ Razorpay Order Placement - Could not add shipping method, continuing anyway')
      }

      console.log('🔄 Razorpay Order Placement - Placing order with Razorpay payment data')

      // Place the order with Razorpay payment data
      await onPaymentCompleted(paymentData)

      console.log('✅ Razorpay Order Placement - Order placed successfully')
    } catch (error: any) {
      console.error('❌ Razorpay Order Placement - Error:', error)
      setErrorMessage(error.message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button
        disabled={notReady || !hasRazorpayData}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid={dataTestId}
      >
        {hasRazorpayData ? 'Place order' : 'Complete payment first'}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="razorpay-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({ notReady }: { notReady: boolean }) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        Place order
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
