"use client"

import { useState, useEffect } from 'react'
import { Button, Input } from "@medusajs/ui"
import { CheckCircleSolid, XCircleSolid } from "@medusajs/icons"

interface DeliveryCheckResult {
  available: boolean
  message: string
  pincode: string
  shipping_cost?: number
  delivery_info?: {
    zone: string
    estimated_days: string
    service_type: string
  }
  breakdown?: {
    gross_amount: number
    delivery_charge: number
    fuel_surcharge: number
    taxes: {
      total_tax: number
    }
  }
  error?: string
}

const DeliveryCheck = () => {
  const [pincode, setPincode] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const [result, setResult] = useState<DeliveryCheckResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const checkDelivery = async () => {
    if (!pincode || pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode')
      return
    }

    setIsChecking(true)
    setError(null)
    setResult(null)

    try {
      // Call the shipping cost API to check delivery availability
      //todo: remove default values
      const originPin = process.env.NEXT_PUBLIC_DELHIVERY_ORIGIN_PINCODE || '500009'
      const weight = '1000' // Default 1kg for product page check
      const paymentType = 'Pre-paid'

      const apiUrl = new URL(`${window.location.origin}/api/shipping-cost`)
      apiUrl.searchParams.append('d_pin', pincode)
      apiUrl.searchParams.append('o_pin', originPin)
      apiUrl.searchParams.append('cgm', weight)
      apiUrl.searchParams.append('pt', paymentType)

      console.log('🔍 Checking delivery for pincode:', pincode)
      const response = await fetch(apiUrl.toString())
      
      if (!response.ok) {
        console.error('❌ Shipping API failed:', response.status)
        throw new Error('Failed to check delivery availability')
      }

      const data = await response.json()
      console.log('📦 Shipping API response:', data)

      if (data.shipping_cost && data.shipping_cost > 0) {
        // Delivery is available
        setResult({
          available: true,
          message: `✅ Delivery available to ${pincode}`,
          pincode: pincode,
          shipping_cost: data.shipping_cost,
          breakdown: data.breakdown,
          delivery_info: {
            zone: data.breakdown?.zone || 'Standard',
            estimated_days: getEstimatedDeliveryDays(data.breakdown?.zone),
            service_type: 'Express'
          }
        })
        console.log('✅ Delivery available with cost:', data.shipping_cost)
      } else {
        // No shipping cost returned, delivery not available
        setResult({
          available: false,
          message: `❌ Delivery not available to ${pincode}`,
          pincode: pincode
        })
        console.log('❌ Delivery not available for pincode:', pincode)
      }
    } catch (err) {
      console.error('❌ Delivery check error:', err)
      setError('Unable to check delivery availability. Please try again.')
    } finally {
      setIsChecking(false)
    }
  }

  // Helper function to estimate delivery days based on zone
  const getEstimatedDeliveryDays = (zone?: string): string => {
    if (!zone) return '3-5 days'
    
    switch (zone.toLowerCase()) {
      case 'metro':
        return '1-2 days'
      case 'a':
        return '2-3 days'
      case 'b':
        return '3-4 days'
      case 'c':
        return '4-5 days'
      case 'd':
        return '5-6 days'
      case 'e':
        return '6-7 days'
      default:
        return '3-5 days'
    }
  }

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    setPincode(value)
    
    // Clear previous results when user starts typing
    if (result || error) {
      setResult(null)
      setError(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      checkDelivery()
    }
  }

  // Load saved pincode from session storage on component mount
  useEffect(() => {
    const savedPincode = sessionStorage.getItem('delivery_pincode')
    if (savedPincode && savedPincode.length === 6) {
      setPincode(savedPincode)
    }
  }, [])

  // Save pincode to session storage when it changes
  useEffect(() => {
    if (pincode.length === 6) {
      sessionStorage.setItem('delivery_pincode', pincode)
      
      // Show "Check Availability" message when pincode is saved
      setResult({
        available: true,
        message: 'Check Availability',
        pincode: pincode
      })
      
      // Dispatch custom event to notify other components
      const event = new CustomEvent('pincodeUpdated', {
        detail: { pincode }
      })
      globalThis.dispatchEvent(event)
    }
  }, [pincode])

  return (
    <div className="border rounded-lg p-4 bg-gray-50" data-testid="delivery-check">
      <h3 className="text-lg font-medium mb-3 text-gray-900">
        Check Delivery Availability
      </h3>
      
      <div className="flex gap-2 mb-3">
        <Input
          type="text"
          placeholder="Enter 6-digit pincode"
          value={pincode}
          onChange={handlePincodeChange}
          onKeyDown={handleKeyDown}
          className="flex-1"
          maxLength={6}
        />
        <Button
          onClick={checkDelivery}
          disabled={isChecking || pincode.length !== 6}
          className="px-6"
        >
          {isChecking ? 'Checking...' : 'Check'}
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <XCircleSolid className="w-5 h-5 text-red-500" />
          <span className="text-red-700 text-sm">{error}</span>
        </div>
      )}

      {/* Success Result */}
      {result && result.available && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center gap-2">
            <CheckCircleSolid className="w-5 h-5 text-green-500" />
            <span className="text-green-700 font-medium">{result.message}</span>
          </div>
        </div>
      )}

      {/* Not Available Result */}
      {result && !result.available && (
        <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-md">
          <XCircleSolid className="w-5 h-5 text-orange-500" />
          <span className="text-orange-700 text-sm">{result.message}</span>
        </div>
      )}

      <div className="text-xs text-gray-500 mt-2">
        Enter your pincode for shipping cost calculation
      </div>
    </div>
  )
}

export default DeliveryCheck