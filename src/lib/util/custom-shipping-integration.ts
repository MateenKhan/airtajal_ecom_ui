/**
 * Custom Shipping Integration Utility
 * Integrates custom shipping calculations with cart total updates
 */

export interface CustomShippingCalculation {
  shipping_cost: number
  calculation_method: string
  shipping_details?: any
  provider?: string
}

export interface CartUpdateResponse {
  success: boolean
  cart_data: {
    cart_id: string
    item_total: number
    subtotal: number
    shipping_total: number
    total: number
    currency_code: string
  }
  shipping_data: {
    shipping_cost: number
    calculation_method: string
    shipping_details?: any
    cart_total_updated: boolean
  }
  verification: {
    cart_updated: boolean
    shipping_stored: boolean
    ready_for_payment: boolean
  }
}

/**
 * Update cart total with custom calculated shipping cost
 */
export async function updateCartWithCustomShipping(
  cartId: string,
  shippingCalculation: CustomShippingCalculation
): Promise<CartUpdateResponse> {
  try {
    const response = await fetch(`/api/store/carts/${cartId}/update-with-custom-shipping`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shipping_cost: shippingCalculation.shipping_cost,
        shipping_details: shippingCalculation.shipping_details,
        calculation_method: shippingCalculation.calculation_method
      })
    })

    if (!response.ok) {
      throw new Error(`Failed to update cart: ${response.statusText}`)
    }

    const result = await response.json()
    
    return result
  } catch (error) {
    throw error
  }
}

/**
 * Get current cart state with shipping information
 */
export async function getCartWithShippingData(cartId: string) {
  try {
    const response = await fetch(`/api/store/carts/${cartId}/update-with-custom-shipping`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error(`Failed to get cart data: ${response.statusText}`)
    }

    const result = await response.json()
    return result
  } catch (error) {
    throw error
  }
}

/**
 * Example integration with your custom shipping calculation
 */
export async function integrateCustomShippingCalculation(
  cartId: string,
  addressData: any,
  customCalculationFunction: (address: any) => Promise<number>
): Promise<CartUpdateResponse> {
  try {
    // Step 1: Calculate shipping cost using your custom method
    const calculatedShippingCost = await customCalculationFunction(addressData)
    // Step 2: Update cart total with the calculated shipping cost
    const cartUpdateResult = await updateCartWithCustomShipping(cartId, {
      shipping_cost: calculatedShippingCost,
      calculation_method: 'custom_calculation',
      shipping_details: {
        address: addressData,
        calculated_at: new Date().toISOString(),
        provider: 'custom'
      }
    })
    return cartUpdateResult
  } catch (error) {
    throw error
  }
}

/**
 * Delhivery-specific integration helper
 */
export async function integrateDelhiveryShipping(
  cartId: string,
  addressData: any,
  delhiveryCalculationFunction: (address: any) => Promise<{ cost: number, details: any }>
): Promise<CartUpdateResponse> {
  try {
    // Calculate shipping using Delhivery
    const delhiveryResult = await delhiveryCalculationFunction(addressData)
    
    // Update cart with Delhivery shipping cost
    return await updateCartWithCustomShipping(cartId, {
      shipping_cost: delhiveryResult.cost,
      calculation_method: 'delhivery_api',
      shipping_details: {
        ...delhiveryResult.details,
        provider: 'delhivery',
        address: addressData,
        calculated_at: new Date().toISOString()
      },
      provider: 'delhivery'
    })
  } catch (error) {
    throw error
  }
}

/**
 * Validate that cart is ready for payment with shipping
 */
export async function validateCartReadyForPayment(cartId: string): Promise<{
  ready: boolean
  cart_total: number
  shipping_included: boolean
  issues: string[]
}> {
  try {
    const cartData = await getCartWithShippingData(cartId)
    
    const issues: string[] = []
    
    if (!cartData.cart_data.total || cartData.cart_data.total <= 0) {
      issues.push('Cart total is zero or invalid')
    }
    
    if (!cartData.has_custom_shipping) {
      issues.push('No shipping cost calculated')
    }
    
    if (!cartData.cart_total_includes_shipping) {
      issues.push('Cart total does not include shipping')
    }
    
    const ready = issues.length === 0
    
    return {
      ready,
      cart_total: cartData.cart_data.total,
      shipping_included: cartData.cart_total_includes_shipping,
      issues
    }
  } catch (error) {
    const err = error as any
    return {
      ready: false,
      cart_total: 0,
      shipping_included: false,
      issues: [`Error validating cart: ${err?.message || 'Unknown error'}`]
    }
  }
}
