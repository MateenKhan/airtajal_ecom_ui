"use client"

import { transferCart } from "@lib/data/customer"
import { ExclamationCircleSolid } from "@medusajs/icons"
import { StoreCart, StoreCustomer } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { useState } from "react"

function CartMismatchBanner(props: {
  customer: StoreCustomer
  cart: StoreCart
}) {
  const { customer, cart } = props
  const [isPending, setIsPending] = useState(false)
  const [actionText, setActionText] = useState("Run transfer again")
  const [retryCount, setRetryCount] = useState(0)

  // Don't show banner if no customer or cart already has customer_id
  if (!customer || !!cart.customer_id) {
    return
  }

  // Don't show banner if we've retried too many times
  if (retryCount >= 3) {
    console.warn('Cart transfer failed after 3 attempts, hiding banner')
    return
  }

  const handleSubmit = async () => {
    try {
      setIsPending(true)
      setActionText("Transferring..")

      console.log('Starting cart transfer for customer:', customer.id, 'cart:', cart.id)
      await transferCart()
      
      console.log('Cart transfer completed successfully')
      // If successful, the page should refresh/redirect
      window.location.reload()
    } catch (error) {
      console.error('Cart transfer failed:', error)
      
      const newRetryCount = retryCount + 1
      setRetryCount(newRetryCount)
      
      // Show more specific error message if possible
      if (error instanceof Error) {
        console.error('Error details:', error.message)
      }
      
      if (newRetryCount >= 3) {
        setActionText("Transfer failed")
      } else {
        setActionText(`Retry (${newRetryCount}/3)`)
      }
      
      setIsPending(false)
    }
  }

  return (
    <div className="flex items-center justify-center small:p-4 p-2 text-center bg-orange-300 small:gap-2 gap-1 text-sm mt-2 text-orange-800">
      <div className="flex flex-col small:flex-row small:gap-2 gap-1 items-center">
        <span className="flex items-center gap-1">
          <ExclamationCircleSolid className="inline" />
          {retryCount >= 3 
            ? "Cart transfer failed. Please refresh the page or contact support."
            : "Something went wrong when we tried to transfer your cart"
          }
        </span>

        <span>·</span>

        {retryCount < 3 ? (
          <Button
            variant="transparent"
            className="hover:bg-transparent active:bg-transparent focus:bg-transparent disabled:text-orange-500 text-orange-950 p-0 bg-transparent"
            size="base"
            disabled={isPending}
            onClick={handleSubmit}
          >
            {actionText}
          </Button>
        ) : (
          <Button
            variant="transparent"
            className="hover:bg-transparent active:bg-transparent focus:bg-transparent text-orange-950 p-0 bg-transparent"
            size="base"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </Button>
        )}
      </div>
    </div>
  )
}

export default CartMismatchBanner
