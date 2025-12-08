'use client'

import React, { useState } from 'react'
import { Button, Container, Text } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { MapPin, Navigation, AlertCircle } from "lucide-react"
import { useLocation } from '@lib/context/location-context'
import DetectedAddressCard from './detected-address-card'
import ManualAddressForm from './manual-address-form'

interface LocationAddressSelectorProps {
  customer: HttpTypes.StoreCustomer | null
  cart: HttpTypes.StoreCart | null
  onAddressSelect: (address: any) => void
  currentAddress?: any
}

type AddressInputMode = 'manual' | 'location'

const LocationAddressSelector: React.FC<LocationAddressSelectorProps> = ({
  customer,
  cart,
  onAddressSelect,
  currentAddress
}) => {
  const [mode, setMode] = useState<AddressInputMode>('manual')
  
  const {
    detectedAddress,
    isLoadingLocation,
    locationError,
    getCurrentLocation,
    clearLocation
  } = useLocation()

  const handleUseDetectedAddress = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (detectedAddress) {
      const addressParts = detectedAddress.formatted_address.split(',')
      const streetAddress = detectedAddress.street_number && detectedAddress.route 
        ? `${detectedAddress.street_number} ${detectedAddress.route}`
        : addressParts[0]?.trim() || ''

      const formattedAddress = {
        first_name: customer?.first_name || '',
        last_name: customer?.last_name || '',
        address_1: streetAddress,
        company: '',
        postal_code: detectedAddress.postal_code,
        city: detectedAddress.locality,
        country_code: 'in',
        province: detectedAddress.administrative_area_level_1,
        phone: customer?.phone || '',
      }
      
      // Update the address data
      onAddressSelect(formattedAddress)
      
      // Switch to manual mode to show the filled form
      setMode('manual')
      
      // Clear the location data since we've used it
      clearLocation()
    }
  }

  const handleGetLocation = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    try {
      await getCurrentLocation()
    } catch (error) {
      console.error('Location detection error:', error)
    }
  }

  const handleModeSwitch = (newMode: AddressInputMode, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setMode(newMode)
    if (newMode === 'manual') {
      clearLocation()
    }
  }

  return (
    <Container className="p-5 space-y-4">
      {/* Mode Selection */}
      <div className="flex gap-2 mb-4">
        <Button
          type="button"
          variant={mode === 'manual' ? 'primary' : 'secondary'}
          size="small"
          onClick={(e) => handleModeSwitch('manual', e)}
          className="flex items-center gap-2"
        >
          <MapPin size={16} />
          Manual Entry
        </Button>
        <Button
          type="button"
          variant={mode === 'location' ? 'primary' : 'secondary'}
          size="small"
          onClick={(e) => handleModeSwitch('location', e)}
          className="flex items-center gap-2"
        >
          <Navigation size={16} />
          Use My Location
        </Button>
      </div>

      {/* Manual Entry Mode (Default) */}
      {mode === 'manual' && (
        <ManualAddressForm
          customer={customer}
          cart={cart}
          onAddressChange={onAddressSelect}
          currentAddress={currentAddress}
        />
      )}

      {/* Location Detection Mode */}
      {mode === 'location' && (
        <div className="space-y-4">
          {!detectedAddress && !isLoadingLocation && !locationError && (
            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
              <Navigation className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <Text className="text-gray-600 mb-4">
                Detect your location automatically
              </Text>
              <Button 
                type="button"
                onClick={handleGetLocation} 
                className="flex items-center gap-2"
              >
                <MapPin size={16} />
                Get My Location
              </Button>
              <Text className="text-xs text-gray-500 mt-2">
                Allow location access when prompted by your browser
              </Text>
            </div>
          )}

          {isLoadingLocation && (
            <div className="text-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-3"></div>
              <Text>Getting your location...</Text>
            </div>
          )}

          {locationError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={16} />
              <div className="flex-1">
                <Text className="text-red-700 font-medium">Location Error</Text>
                <Text className="text-red-600 text-sm mt-1">{locationError}</Text>
                <div className="flex gap-2 mt-3">
                  <Button 
                    type="button"
                    size="small" 
                    onClick={handleGetLocation}
                  >
                    Try Again
                  </Button>
                  <Button 
                    type="button"
                    size="small" 
                    variant="secondary"
                    onClick={(e) => handleModeSwitch('manual', e)}
                  >
                    Enter Manually
                  </Button>
                </div>
              </div>
            </div>
          )}

          {detectedAddress && (
            <DetectedAddressCard
              address={detectedAddress}
              onUse={handleUseDetectedAddress}
              onRetry={handleGetLocation}
            />
          )}
        </div>
      )}
    </Container>
  )
}

export default LocationAddressSelector