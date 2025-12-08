"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheOptions,
  getCacheTag,
  getCartId,
  removeCartId,
  setCartId,
} from "./cookies"
import { getRegion } from "./regions"

/**
 * Retrieves a cart by its ID. If no ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to retrieve.
 * @returns The cart object if found, or null if not found.
 */
export async function retrieveCart(cartId?: string, fields?: string) {
  const id = cartId || (await getCartId())
  fields ??= "*items, *region, *items.product, *items.variant, *items.thumbnail, *items.metadata, +items.total, *promotions, +shipping_methods.name"

  if (!id) {
    return null
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("carts")),
  }

  try {
    const cart = await sdk.client
      .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${id}`, {
        method: "GET",
        query: {
          fields
        },
        headers,
        next,
        cache: "no-store", // Disable caching for cart operations to prevent stale data
      })
      .then(({ cart }: { cart: HttpTypes.StoreCart }) => cart)
    
    // Check if cart is completed - just return null without removing cookie
    // The cookie will be removed when a Server Action tries to use it
    // @ts-ignore - completed_at exists but may not be in type definition
    if (cart?.completed_at) {
      return null
    }
    
    return cart
  } catch (error: any) {
    // If cart not found, just return null
    // Don't try to remove cookies here as we might not be in a Server Action context
    if (error?.response?.status === 404) {
      return null
    }

    // For other errors, still return null but log the error
    return null
  }
}

export async function getOrSetCart(countryCode: string) {
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  let cart = await retrieveCart(undefined, 'id,region_id,completed_at,customer_id')

  const headers = {
    ...(await getAuthHeaders()),
  }

  // If we have a cart and user is authenticated, check if it needs to be linked
  if (cart && headers && Object.keys(headers).length > 0 && !cart.customer_id) {
    try {
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
      
      const linkResponse = await fetch(`${backendUrl}/store/carts/${cart.id}/link-customer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey,
          ...headers,
        },
      })
      
      if (linkResponse.ok) {
        // Fetch the updated cart
        const updatedCartResp = await sdk.store.cart.retrieve(cart.id, {}, headers)
        cart = updatedCartResp.cart
      }
    } catch (linkError: any) {
      // Cart linking failed, but continue
    }
  }

  // If no cart or cart is completed, check for customer cart first (if authenticated)
  if (!cart) {
    // If user is authenticated, check for existing customer cart
    if (headers && Object.keys(headers).length > 0) {
      const customerCart = await retrieveCustomerCart()
      if (customerCart) {
        await setCartId(customerCart.id)
        cart = customerCart
        
        // Update region if needed
        if (cart.region_id !== region.id) {
          await sdk.store.cart.update(cart.id, { region_id: region.id }, {}, headers)
          const cartCacheTag = await getCacheTag("carts")
          revalidateTag(cartCacheTag)
        }
        
        return cart
      }
    }
    
    // No customer cart found, create a new one
    // Remove old cart ID if it exists (cleanup completed cart)
    const oldCartId = await getCartId()
    if (oldCartId) {
      await removeCartId()
    }
    
    // Get customer email if authenticated
    let customerEmail = null
    if (headers && Object.keys(headers).length > 0) {
      try {
        const customerResp = await sdk.client.fetch<{ customer: any }>(`/store/customers/me`, {
          method: "GET",
          headers,
        })
        customerEmail = customerResp.customer?.email
      } catch (e) {
        // Customer email not available
      }
    }
    
    const cartResp = await sdk.store.cart.create(
      { 
        region_id: region.id,
        ...(customerEmail && { email: customerEmail })
      },
      {},
      headers
    )
    cart = cartResp.cart

    await setCartId(cart.id)

    // Link cart to customer if authenticated
    if (headers && Object.keys(headers).length > 0) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
        const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
        
        const linkResponse = await fetch(`${backendUrl}/store/carts/${cart.id}/link-customer`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-publishable-api-key": publishableKey,
            ...headers,
          },
        })
        
        if (linkResponse.ok) {
          // Fetch the updated cart to get customer_id
          const updatedCartResp = await sdk.store.cart.retrieve(cart.id, {}, headers)
          cart = updatedCartResp.cart
        }
      } catch (linkError: any) {
        // Cart linking failed, but continue
      }
    }

    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  if (cart && cart?.region_id !== region.id) {
    await sdk.store.cart.update(cart.id, { region_id: region.id }, {}, headers)
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  return cart
}

export async function updateCart(data: HttpTypes.StoreUpdateCart) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found, please create one before updating")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, data, {}, headers)
    .then(async ({ cart }: { cart: HttpTypes.StoreCart }) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)

      return cart
    })
    .catch(medusaError)
}

export async function addToCart({
  variantId,
  quantity,
  countryCode,
  pincode,
  preCalculatedShipping,
}: {
  variantId: string
  quantity: number
  countryCode: string
  pincode?: string
  preCalculatedShipping?: number
}) {
  if (!variantId) {
    throw new Error("Missing variant ID when adding to cart")
  }

  if (!quantity || quantity < 1) {
    throw new Error("Invalid quantity when adding to cart")
  }

  const cart = await getOrSetCart(countryCode)

  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }

  if (!cart.id) {
    throw new Error("Cart ID is missing")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  try {
    await sdk.store.cart
      .createLineItem(
        cart.id,
        {
          variant_id: variantId,
          quantity,
        },
        {},
        headers
      )
    
    // Shipping cost will be calculated in cart display using pincode from product page
    
    const cartCacheTag = await getCacheTag("carts")
    if (cartCacheTag) {
      revalidateTag(cartCacheTag)
    }
    revalidateTag("carts")

    return { success: true }
  } catch (error: any) {
    // Check for fulfillment_sets error in message, stack, or nested errors
    const errorString = JSON.stringify(error)
    const isFulfillmentError =
      error?.message?.includes("fulfillment_sets") ||
      error?.stack?.includes("fulfillment_sets") ||
      errorString.includes("fulfillment_sets") ||
      error?.cause?.message?.includes("fulfillment_sets")

    if (isFulfillmentError) {
      try {
        // Wait a moment for the operation to complete
        await new Promise(resolve => setTimeout(resolve, 500))

        // Invalidate cache and refresh cart
        const cartCacheTag = await getCacheTag("carts")
        if (cartCacheTag) {
          revalidateTag(cartCacheTag)
        }
        revalidateTag("carts")

        // Check if the item was actually added despite the error
        const updatedCart = await retrieveCart(cart.id, "id,*items")
        if (updatedCart?.items) {
          // Look for the item that was just added (match by variant ID)
          const existingItem = updatedCart.items.find(item =>
            item.variant?.id === variantId || item.variant_id === variantId
          )

          if (existingItem) {
            // If item already existed, check if quantity increased
            const expectedQuantity = (existingItem.quantity || 0) >= quantity
            if (expectedQuantity) {
              return { success: true }
            }
          }
        }
      } catch (recheckError) {
        // Recheck failed, continue to throw error
      }

      // If we get here, the operation may have failed or partially succeeded
      throw new Error("There was an issue adding the item to your cart. Please refresh the page and try again. The item may have been added.")
    }

    // Handle other specific error cases
    if (error?.response?.status === 404 || error?.status === 404) {
      throw new Error("Product variant not found")
    }
    if (error?.response?.status === 400 || error?.status === 400) {
      // Extract more specific error message from the response
      const errorMessage = error?.data?.message || 
                          error?.response?.data?.message || 
                          error?.body?.message ||
                          error?.message
      
      // Handle completed cart - create a new one and retry
      if (errorMessage?.includes("already completed")) {
        await removeCartId()
        
        // Create a new cart
        const newCart = await getOrSetCart(countryCode)
        
        if (newCart) {
          // Retry the operation with the new cart
          try {
            await sdk.store.cart.createLineItem(
              newCart.id,
              {
                variant_id: variantId,
                quantity,
              },
              {},
              headers
            )
            
            const cartCacheTag = await getCacheTag("carts")
            if (cartCacheTag) {
              revalidateTag(cartCacheTag)
            }
            revalidateTag("carts")
            
            return { success: true }
          } catch (retryError: any) {
            throw new Error("Failed to add item to cart. Please refresh the page and try again.")
          }
        }
        
        throw new Error("Your previous cart was completed. Please refresh the page to start a new cart.")
      }
      
      // Provide more specific error messages based on common issues
      if (errorMessage?.includes("variant")) {
        throw new Error("The selected product variant is not available. Please try a different option.")
      }
      if (errorMessage?.includes("inventory") || errorMessage?.includes("stock")) {
        throw new Error("This product is currently out of stock.")
      }
      if (errorMessage?.includes("region") || errorMessage?.includes("currency")) {
        throw new Error("This product is not available in your region.")
      }
      if (errorMessage?.includes("sales_channel") || errorMessage?.includes("sales channel")) {
        throw new Error("Product is not available through this sales channel.")
      }
      
      // Generic 400 error with the actual message if available
      throw new Error(errorMessage || "Invalid request. Please check the product and try again.")
    }
    if (error?.response?.status === 500 || error?.status === 500) {
      throw new Error("Server error occurred while adding item to cart. Please try again.")
    }

    throw medusaError(error)
  }
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when updating line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when updating line item")
  }

  if (quantity <= 0) {
    throw new Error("Quantity must be greater than 0")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  try {
    await sdk.store.cart.updateLineItem(cartId, lineId, { quantity }, {}, headers)

    // Use more specific cache invalidation
    const cartCacheTag = await getCacheTag("carts")
    if (cartCacheTag) {
      revalidateTag(cartCacheTag)
    }
    // Also invalidate global cart cache
    revalidateTag("carts")

    return { success: true }
  } catch (error: any) {
    console.error("Error updating line item:", error)

    // Check for fulfillment_sets error in message, stack, or nested errors
    const errorString = JSON.stringify(error)
    const isFulfillmentError =
      error?.message?.includes("fulfillment_sets") ||
      error?.stack?.includes("fulfillment_sets") ||
      errorString.includes("fulfillment_sets") ||
      error?.cause?.message?.includes("fulfillment_sets")

    if (isFulfillmentError) {
      console.log("🔧 Detected fulfillment_sets error - checking if operation succeeded")

      try {
        // Wait a moment for the operation to complete
        await new Promise(resolve => setTimeout(resolve, 500))

        // Invalidate cache and refresh cart
        const cartCacheTag = await getCacheTag("carts")
        if (cartCacheTag) {
          revalidateTag(cartCacheTag)
        }
        revalidateTag("carts")

        // Check if the update actually succeeded despite the error
        const updatedCart = await retrieveCart(cartId, "id,*items")
        const updatedItem = updatedCart?.items?.find(item => item.id === lineId)

        if (updatedItem && updatedItem.quantity === quantity) {
          console.log("✅ Line item was updated successfully despite fulfillment error")
          return { success: true }
        }
      } catch (recheckError) {
        console.error("Recheck failed:", recheckError)
      }

      // If we get here, the operation may have failed or partially succeeded
      throw new Error("There was an issue updating the cart item. Please refresh the page and check if the quantity was updated.")
    }

    // Provide more specific error messages
    if (error?.response?.status === 404 || error?.status === 404) {
      throw new Error("Cart or line item not found")
    }
    if (error?.response?.status === 400 || error?.status === 400) {
      throw new Error("Invalid request. Please refresh the page and try again.")
    }
    if (error?.response?.status === 500 || error?.status === 500) {
      throw new Error("Server error occurred while updating item. Please try again.")
    }
    throw new Error(`Failed to update item: ${error?.message || 'Unknown error'}`)
  }
}

export async function deleteLineItem(lineId: string) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when deleting line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when deleting line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  try {
    console.log(`🔧 Deleting line item ${lineId}`)

    // Use standard Medusa SDK with error handling
    await sdk.store.cart.deleteLineItem(cartId, lineId, {}, headers)

    console.log(`✅ Line item deleted successfully`)

    // Use more specific cache invalidation
    const cartCacheTag = await getCacheTag("carts")
    if (cartCacheTag) {
      revalidateTag(cartCacheTag)
    }
    // Also invalidate global cart cache
    revalidateTag("carts")

    return { success: true }
  } catch (error: any) {
    console.error("Error deleting line item:", error)

    // Check for fulfillment_sets error in message, stack, or nested errors
    const errorString = JSON.stringify(error)
    const isFulfillmentError =
      error?.message?.includes("fulfillment_sets") ||
      error?.stack?.includes("fulfillment_sets") ||
      errorString.includes("fulfillment_sets") ||
      error?.cause?.message?.includes("fulfillment_sets")

    if (isFulfillmentError) {
      console.log("🔧 Detected fulfillment_sets error - checking if operation succeeded")

      try {
        // Wait a moment for the operation to complete
        await new Promise(resolve => setTimeout(resolve, 500))

        // Invalidate cache and refresh cart
        const cartCacheTag = await getCacheTag("carts")
        if (cartCacheTag) {
          revalidateTag(cartCacheTag)
        }
        revalidateTag("carts")

        // Check if the item was actually deleted despite the error
        const updatedCart = await retrieveCart(cartId, "id,*items")
        const itemStillExists = updatedCart?.items?.find(item => item.id === lineId)

        if (!itemStillExists) {
          console.log("✅ Line item was deleted successfully despite fulfillment error")
          return { success: true }
        }
      } catch (recheckError) {
        console.error("Recheck failed:", recheckError)
      }

      // If we get here, the operation may have failed or partially succeeded
      throw new Error("There was an issue removing the item from cart. Please refresh the page and check if the item was removed.")
    }

    // Provide more specific error messages
    if (error?.response?.status === 404 || error?.status === 404) {
      throw new Error("Cart or line item not found")
    }
    if (error?.response?.status === 400 || error?.status === 400) {
      throw new Error("Invalid request. Please refresh the page and try again.")
    }
    if (error?.response?.status === 500 || error?.status === 500) {
      throw new Error("Server error occurred while removing item. Please try again.")
    }
    throw new Error(`Failed to delete item: ${error?.message || 'Unknown error'}`)
  }
}

export async function setShippingMethod({
  cartId,
  shippingMethodId,
}: {
  cartId: string
  shippingMethodId: string
}) {

  try {
    // Use our minimal custom shipping method API route
    const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
    const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""


    const response = await fetch(`${backendUrl}/store/carts/${cartId}/shipping-methods`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": publishableKey,
        ...await getAuthHeaders(),
      },
      body: JSON.stringify({
        option_id: shippingMethodId
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(`HTTP ${response.status}: ${errorData.error || "Failed to set shipping method"}`)
    }

    const result = await response.json()

    // Verify the shipping method was actually set

    // Wait a moment for the data to be saved
    await new Promise(resolve => setTimeout(resolve, 500))

    // Check using our GET endpoint
    const verifyResponse = await fetch(`${backendUrl}/store/carts/${cartId}/shipping-methods`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": publishableKey,
        ...await getAuthHeaders(),
      },
    })

    if (verifyResponse.ok) {
      const verifyResult = await verifyResponse.json()

      if (verifyResult.has_selection && verifyResult.shipping_selection?.selected_shipping_option === shippingMethodId) {

        // Invalidate caches to refresh the UI
        revalidateTag("cart")
        revalidateTag("shipping-options")

        return { success: true, verified: true, data: verifyResult.shipping_selection }
      } else {

        // Don't throw error immediately, let's check if the data is there but not being read correctly
        if (verifyResult.debug?.raw_metadata?.selected_shipping_option === shippingMethodId) {
          revalidateTag("cart")
          revalidateTag("shipping-options")
          return { success: true, verified: true, data: verifyResult.debug.raw_metadata }
        }
      }
    } else {
    }

    // If we get here, verification failed but API succeeded

    // Invalidate caches anyway
    revalidateTag("cart")
    revalidateTag("shipping-options")

    return result

  } catch (error: any) {

    // Final fallback - check if it was set anyway
    try {

      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 1000))

      const verifyResponse = await fetch(`${backendUrl}/store/carts/${cartId}/shipping-methods`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey,
          ...await getAuthHeaders(),
        },
      })

      if (verifyResponse.ok) {
        const verifyResult = await verifyResponse.json()

        if (verifyResult.has_selection && verifyResult.shipping_selection?.selected_shipping_option === shippingMethodId) {

          // Invalidate caches
          revalidateTag("cart")
          revalidateTag("shipping-options")

          return { success: true, verified: true, recovered: true, data: verifyResult.shipping_selection }
        }

        // Check raw metadata as fallback
        if (verifyResult.debug?.raw_metadata?.selected_shipping_option === shippingMethodId) {

          // Invalidate caches
          revalidateTag("cart")
          revalidateTag("shipping-options")

          return { success: true, verified: true, recovered: true, data: verifyResult.debug.raw_metadata }
        }
      }


    } catch (finalError) {
    }

    // Ultimate failure
    throw new Error("Unable to set shipping method using minimal custom API. Please refresh the page and try again.")
  }
}

export async function initiatePaymentSession(
  cart: HttpTypes.StoreCart,
  data: HttpTypes.StoreInitializePaymentSession
) {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.payment
    .initiatePaymentSession(cart, data, {}, headers)
    .then(async (resp) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)
      return resp
    })
    .catch(medusaError)
}

export async function applyPromotions(codes: string[]) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, { promo_codes: codes }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}

export async function applyGiftCard(code: string) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, { gift_cards: [{ code }] }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function removeDiscount(code: string) {
  // const cartId = getCartId()
  // if (!cartId) return "No cartId cookie found"
  // try {
  //   await deleteDiscount(cartId, code)
  //   revalidateTag("cart")
  // } catch (error: any) {
  //   throw error
  // }
}

export async function removeGiftCard(
  codeToRemove: string,
  giftCards: any[]
  // giftCards: GiftCard[]
) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, {
  //       gift_cards: [...giftCards]
  //         .filter((gc) => gc.code !== codeToRemove)
  //         .map((gc) => ({ code: gc.code })),
  //     }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function submitPromotionForm(
  currentState: unknown,
  formData: FormData
) {
  const code = formData.get("code") as string
  try {
    await applyPromotions([code])
  } catch (e: any) {
    return e.message
  }
}

// TODO: Pass a POJO instead of a form entity here
export async function setAddresses(currentState: unknown, formData: FormData) {

  try {
    if (!formData) {
      throw new Error("No form data found when setting addresses")
    }

    const cartId = await getCartId()
    if (!cartId) {
      throw new Error("No existing cart found when setting addresses")
    }

    const firstName = (formData.get("shipping_address.first_name") || "").toString().trim()
    const lastName = (formData.get("shipping_address.last_name") || "").toString().trim()
    const address1 = (formData.get("shipping_address.address_1") || "").toString().trim()
    const company = (formData.get("shipping_address.company") || "").toString().trim()
    const postalCode = (formData.get("shipping_address.postal_code") || "").toString().trim()
    const city = (formData.get("shipping_address.city") || "").toString().trim()
    const countryCode = (formData.get("shipping_address.country_code") || "in").toString().trim().toLowerCase()
    const province = (formData.get("shipping_address.province") || "").toString().trim()
    const phone = (formData.get("shipping_address.phone") || "").toString().trim()
    const email = (formData.get("email") || "").toString().trim()

    const pinOk = /^\d{6}$/.test(postalCode)
    const phoneOk = /^\d{10}$/.test(phone)
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    if (!firstName || firstName.length < 2) {
      return "Enter a valid first name (min 2 characters)."
    }
    if (!lastName || lastName.length < 2) {
      return "Enter a valid last name (min 2 characters)."
    }
    if (!address1 || address1.length < 5) {
      return "Enter a valid address line 1 (min 5 characters)."
    }
    if (!pinOk) {
      return "Enter a valid 6-digit PIN code."
    }
    if (!city || city.length < 2) {
      return "Enter a valid city (min 2 characters)."
    }
    if (!province || province.length < 2) {
      return "Enter a valid state (min 2 characters)."
    }
    if (!phoneOk) {
      return "Enter a valid 10-digit phone number."
    }
    if (!emailOk) {
      return "Enter a valid email address."
    }

    const data = {
      shipping_address: {
        first_name: firstName,
        last_name: lastName,
        address_1: address1,
        address_2: "",
        company,
        postal_code: postalCode,
        city,
        country_code: countryCode,
        province,
        phone,
      },
      email,
    } as any

    const sameAsBilling = formData.get("same_as_billing")
    if (sameAsBilling === "on") data.billing_address = data.shipping_address

    if (sameAsBilling !== "on")
      data.billing_address = {
        first_name: formData.get("billing_address.first_name"),
        last_name: formData.get("billing_address.last_name"),
        address_1: formData.get("billing_address.address_1"),
        address_2: "",
        company: formData.get("billing_address.company"),
        postal_code: formData.get("billing_address.postal_code"),
        city: formData.get("billing_address.city"),
        country_code: formData.get("billing_address.country_code"),
        province: formData.get("billing_address.province"),
        phone: formData.get("billing_address.phone"),
      }

    // Update cart with addresses
    await updateCart(data)

    // Custom shipping cost calculation using only user's API
    const destinationPincode = data.shipping_address.postal_code as string

    if (destinationPincode && destinationPincode.length === 6 && /^\d{6}$/.test(destinationPincode)) {

      try {
        // Get current cart to calculate total weight from quantity
        const cart = await retrieveCart(cartId, "*items")

        const totalQuantity = cart?.items?.reduce((total, item) => {
          return total + (item.quantity || 1)
        }, 0) || 1

        // Convert quantity to weight (1000g per item)
        const totalWeight = totalQuantity * 1000


        // Build custom API URL
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8000'
        const apiUrl = new URL(`${baseUrl}/api/shipping-cost`)
        apiUrl.searchParams.append('d_pin', destinationPincode)
        apiUrl.searchParams.append('o_pin', '110042') // Origin PIN
        apiUrl.searchParams.append('cgm', totalWeight.toString())
        apiUrl.searchParams.append('pt', 'Pre-paid')


        const response = await fetch(apiUrl.toString(), {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        })


        if (response.ok) {
          const result = await response.json()


          // Store shipping cost in backend storage using update-with-custom-shipping endpoint
          const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
          const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

          const storePayload = {
            shipping_cost: result.shipping_cost,
            shipping_details: result.breakdown,
            calculation_method: 'delhivery_api'
          }

          const storeResponse = await fetch(`${backendUrl}/store/carts/${cartId}/update-with-custom-shipping`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-publishable-api-key": publishableKey,
              ...await getAuthHeaders(),
            },
            body: JSON.stringify(storePayload),
          })


          if (storeResponse.ok) {
            const storeResult = await storeResponse.json()
          } else {
            const errorText = await storeResponse.text()
          }

        } else {
          const errorData = await response.text()
        }

      } catch (error) {
        
      }
    } else {
      
    }

  } catch (e: any) {
    
    return e.message
  }

  const countryCode = formData.get("shipping_address.country_code")
  // Redirect directly to payment step (skip delivery step)
  redirect(`/${countryCode}/checkout?step=payment`)
}

/**
 * Places an order for a cart. If no cart ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to place an order for.
 * @param paymentData - optional - Payment data (e.g., Razorpay payment details) to pass to the backend
 * @returns The cart object if the order was successful, or null if not.
 */
export async function placeOrder(cartId?: string, paymentData?: any) {
  const id = cartId || (await getCartId())

  if (!id) {
    throw new Error("No existing cart found when placing an order")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  let cartRes: any

  // If we have payment data (e.g., Razorpay), use custom endpoint
  if (paymentData) {
    const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
    const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

    console.log("🔄 placeOrder - Using custom complete endpoint with payment data")

    const response = await fetch(`${backendUrl}/store/carts/${id}/complete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": publishableKey,
        ...headers,
      },
      body: JSON.stringify({
        additional_data: paymentData
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: "Failed to complete cart" }))
      throw new Error(errorData.message || "Failed to complete cart")
    }

    cartRes = await response.json()
  } else {
    // Use standard SDK for non-payment data cases
    cartRes = await sdk.store.cart
      .complete(id, {}, headers)
      .catch(medusaError)
  }

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag)

  if (cartRes?.type === "order") {
    const countryCode =
      cartRes.order.shipping_address?.country_code?.toLowerCase()

    const orderCacheTag = await getCacheTag("orders")
    revalidateTag(orderCacheTag)

    // Remove cart ID from cookies for server-side cleanup
    await removeCartId()
    
    console.log("✅ placeOrder - Order created successfully:", {
      order_id: cartRes.order.id,
      country_code: countryCode
    })
    
    // Return order data for client-side handling (cleanup and redirect)
    return {
      type: "order",
      order: cartRes.order,
      countryCode: countryCode || 'in'
    }
  }

  return cartRes.cart
}

/**
 * Updates the countrycode param and revalidates the regions cache
 * @param regionId
 * @param countryCode
 */
export async function updateRegion(countryCode: string, currentPath: string) {
  const cartId = await getCartId()
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  if (cartId) {
    await updateCart({ region_id: region.id })
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  const regionCacheTag = await getCacheTag("regions")
  revalidateTag(regionCacheTag)

  const productsCacheTag = await getCacheTag("products")
  revalidateTag(productsCacheTag)

  redirect(`/${countryCode}${currentPath}`)
}

export async function listCartOptions() {
  const cartId = await getCartId()
  const headers = {
    ...(await getAuthHeaders()),
  }
  const next = {
    ...(await getCacheOptions("shippingOptions")),
  }

  return await sdk.client.fetch<{
    shipping_options: HttpTypes.StoreCartShippingOption[]
  }>("/store/shipping-options", {
    query: { cart_id: cartId },
    next,
    headers,
    cache: "force-cache",
  })
}

/**
 * Retrieves the customer's active cart from the server
 * This is used after login to restore the customer's cart
 */
export async function retrieveCustomerCart(): Promise<HttpTypes.StoreCart | null> {
  const headers = {
    ...(await getAuthHeaders()),
  }

  if (!headers || Object.keys(headers).length === 0) {
    return null
  }

  try {
    const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
    const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
    
    const response = await fetch(`${backendUrl}/store/carts/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": publishableKey,
        ...headers,
      },
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    
    if (data.carts && data.carts.length > 0) {
      return data.carts[0]
    }

    return null
  } catch (error: any) {
    return null
  }
}
