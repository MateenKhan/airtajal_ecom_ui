'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'
import { LocationService, LocationCoordinates, AddressFromLocation } from '@lib/util/location'

interface LocationContextType {
  currentLocation: LocationCoordinates | null
  detectedAddress: AddressFromLocation | null
  isLoadingLocation: boolean
  locationError: string | null
  getCurrentLocation: () => Promise<void>
  clearLocation: () => void
}

const LocationContext = createContext<LocationContextType | undefined>(undefined)

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState<LocationCoordinates | null>(null)
  const [detectedAddress, setDetectedAddress] = useState<AddressFromLocation | null>(null)
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)

  const locationService = LocationService.getInstance()

  const getCurrentLocation = useCallback(async () => {
    console.log('🎯 LocationContext: Starting location detection...')
    setIsLoadingLocation(true)
    setLocationError(null)
    setCurrentLocation(null)
    setDetectedAddress(null)

    try {
      console.log('📍 LocationContext: Calling location service...')
      const coords = await locationService.getCurrentLocation()
      console.log('✅ LocationContext: Got coordinates:', coords)
      setCurrentLocation(coords)

      console.log('🗺️ LocationContext: Getting address from coordinates...')
      const address = await locationService.getAddressFromCoordinates(coords)
      if (address) {
        console.log('✅ LocationContext: Address detected:', address)
        setDetectedAddress(address)
      } else {
        console.log('❌ LocationContext: No address found')
        setLocationError('Could not determine address from location')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get location'
      console.error('❌ LocationContext: Error:', error)
      setLocationError(errorMessage)
    } finally {
      console.log('🏁 LocationContext: Location detection finished')
      setIsLoadingLocation(false)
    }
  }, [locationService])

  const clearLocation = useCallback(() => {
    setCurrentLocation(null)
    setDetectedAddress(null)
    setLocationError(null)
  }, [])

  const value: LocationContextType = {
    currentLocation,
    detectedAddress,
    isLoadingLocation,
    locationError,
    getCurrentLocation,
    clearLocation
  }

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  )
}

export const useLocation = () => {
  const context = useContext(LocationContext)
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider')
  }
  return context
}