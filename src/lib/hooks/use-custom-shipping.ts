"use client"

import { useState, useCallback } from 'react'
import { 
  updateCartWithCustomShipping, 
  getCartWithShippingData, 
  validateCartReadyForPayment,
  type CustomShippingCalculation,
  type CartUpdateResponse 
} from '@lib/util/custom-shipping-integration'

export interface UseCustomShippingReturn {
  // State
  isCalculating: boolean
  isUpdatingCart: boolean
  error: string | null
  cartData: any
  shippingCost: number | null
  cartReady: boolean
  
  // Actions
  calculateAndUpdateShipping: (
    cartId: string, 
    addressData: any, 
    calculationFunction: (address: any) => Promise<number>
  ) => Promise<CartUpdateResponse>
  
  updateCartShipping: (cartId: string, shippingCalculation: CustomShippingCalculation) => Promise<CartUpdateResponse>
  
  getCartData: (cartId: string) => Promise<any>
  
  validateCart: (cartId: string) => Promise<boolean>
  
  // Utilities
  clearError: () => void
  reset: () => void
}

export const useCustomShipping = (): UseCustomShippingReturn => {
  const [isCalculating, setIsCalculating] = useState(false)
  const [isUpdatingCart, setIsUpdatingCart] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cartData, setCartData] = useState<any>(null)
  const [shippingCost, setShippingCost] = useState<number | null>(null)
  const [cartReady, setCartReady] = useState(false)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const reset = useCallback(() => {
    setIsCalculating(false)
    setIsUpdatingCart(false)
    setError(null)
    setCartData(null)
    setShippingCost(null)
    setCartReady(false)
  }, [])

  const calculateAndUpdateShipping = useCallback(async (
    cartId: string,
    addressData: any,
    calculationFunction: (address: any) => Promise<number>
  ): Promise<CartUpdateResponse> => {
    setIsCalculating(true)
    setError(null)

    try {
      console.log('🔄 Starting custom shipping calculation and cart update...')
      
      // Step 1: Calculate shipping cost
      const calculatedCost = await calculationFunction(addressData)
      setShippingCost(calculatedCost)
      
      console.log('💰 Shipping cost calculated:', calculatedCost)
      
      // Step 2: Update cart with shipping cost
      setIsUpdatingCart(true)
      const result = await updateCartWithCustomShipping(cartId, {
        shipping_cost: calculatedCost,
        calculation_method: 'custom',
        shipping_details: {
          address: addressData,
          calculated_at: new Date().toISOString()
        }
      })
      
      setCartData(result.cart_data)
      setCartReady(result.verification.ready_for_payment)
      
      console.log('✅ Cart updated successfully with shipping')
      
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate and update shipping'
      setError(errorMessage)
      console.error('❌ Shipping calculation and update failed:', err)
      throw err
    } finally {
      setIsCalculating(false)
      setIsUpdatingCart(false)
    }
  }, [])

  const updateCartShipping = useCallback(async (
    cartId: string,
    shippingCalculation: CustomShippingCalculation
  ): Promise<CartUpdateResponse> => {
    setIsUpdatingCart(true)
    setError(null)

    try {
      const result = await updateCartWithCustomShipping(cartId, shippingCalculation)
      
      setCartData(result.cart_data)
      setShippingCost(result.shipping_data.shipping_cost)
      setCartReady(result.verification.ready_for_payment)
      
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update cart with shipping'
      setError(errorMessage)
      throw err
    } finally {
      setIsUpdatingCart(false)
    }
  }, [])

  const getCartData = useCallback(async (cartId: string) => {
    try {
      const result = await getCartWithShippingData(cartId)
      setCartData(result.cart_data)
      setShippingCost(result.shipping_data?.shipping_cost || null)
      setCartReady(result.ready_for_payment)
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get cart data'
      setError(errorMessage)
      throw err
    }
  }, [])

  const validateCart = useCallback(async (cartId: string): Promise<boolean> => {
    try {
      const validation = await validateCartReadyForPayment(cartId)
      setCartReady(validation.ready)
      
      if (!validation.ready) {
        setError(`Cart not ready: ${validation.issues.join(', ')}`)
      }
      
      return validation.ready
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to validate cart'
      setError(errorMessage)
      return false
    }
  }, [])

  return {
    // State
    isCalculating,
    isUpdatingCart,
    error,
    cartData,
    shippingCost,
    cartReady,
    
    // Actions
    calculateAndUpdateShipping,
    updateCartShipping,
    getCartData,
    validateCart,
    
    // Utilities
    clearError,
    reset
  }
}

/**
 * Specialized hook for Delhivery integration
 */
export const useDelhiveryShipping = () => {
  const customShipping = useCustomShipping()

  const calculateDelhiveryShipping = useCallback(async (
    cartId: string,
    addressData: any,
    delhiveryCalculationFunction: (address: any) => Promise<{ cost: number, details: any }>
  ) => {
    return customShipping.calculateAndUpdateShipping(
      cartId,
      addressData,
      async (address) => {
        const result = await delhiveryCalculationFunction(address)
        return result.cost
      }
    )
  }, [customShipping])

  return {
    ...customShipping,
    calculateDelhiveryShipping
  }
}