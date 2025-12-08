'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Button, Text } from "@medusajs/ui"
import { Search, MapPin, Loader2 } from "lucide-react"
import { AddressFromLocation } from '@lib/util/location'
import { HttpTypes } from "@medusajs/types"

interface AddressSearchInputProps {
  onAddressSelect: (address: any) => void
  customer: HttpTypes.StoreCustomer | null
}

const AddressSearchInput: React.FC<AddressSearchInputProps> = ({
  onAddressSelect,
  customer
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<AddressFromLocation[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchTimeout = useRef<number | null>(null)

  useEffect(() => {
    if (searchQuery.length > 2) {
      // Debounce search
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current)
      }
      
      searchTimeout.current = window.setTimeout(async () => {
        setIsSearching(true)
        try {
          const response = await fetch(`/api/geocode?type=forward&address=${encodeURIComponent(searchQuery)}`)
          if (response.ok) {
            const data = await response.json()
            const mapped: AddressFromLocation[] = (Array.isArray(data) ? data : []).map((item: any) => ({
              formatted_address: String(item.display_name || ''),
              street_number: String(item.address?.house_number || ''),
              route: String(item.address?.road || item.address?.street || ''),
              locality: String(item.address?.city || item.address?.town || item.address?.village || item.address?.suburb || ''),
              administrative_area_level_1: String(item.address?.state || item.address?.region || ''),
              administrative_area_level_2: String(item.address?.district || item.address?.county || ''),
              country: String(item.address?.country || 'India'),
              postal_code: String(item.address?.postcode || ''),
              place_id: String(item.place_id || '')
            }))
            setSearchResults(mapped)
          } else {
            setSearchResults([])
          }
          setShowResults(true)
        } catch (error) {
          setSearchResults([])
        } finally {
          setIsSearching(false)
        }
      }, 500)
    } else {
      setSearchResults([])
      setShowResults(false)
    }

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current)
      }
    }
  }, [searchQuery])

  const handleAddressSelect = (address: AddressFromLocation) => {
    const formattedAddress = {
      first_name: customer?.first_name || '',
      last_name: customer?.last_name || '',
      address_1: `${address.street_number} ${address.route}`.trim() || address.formatted_address.split(',')[0],
      company: '',
      postal_code: address.postal_code,
      city: address.locality,
      country_code: 'in',
      province: address.administrative_area_level_1,
      phone: customer?.phone || '',
    }
    onAddressSelect(formattedAddress)
    setShowResults(false)
    setSearchQuery('')
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search for your address, area, or landmark..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {isSearching && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 animate-spin" size={16} />
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {searchResults.map((address, index) => (
              <button
                key={index}
                onClick={() => handleAddressSelect(address)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-start gap-3 border-b border-gray-100 last:border-b-0"
              >
                <MapPin className="text-gray-400 flex-shrink-0 mt-0.5" size={16} />
                <div>
                  <Text className="text-sm font-medium">{address.locality}, {address.administrative_area_level_1}</Text>
                  <Text className="text-xs text-gray-600 mt-1">{address.formatted_address}</Text>
                  {address.postal_code && (
                    <Text className="text-xs text-gray-500 mt-1">PIN: {address.postal_code}</Text>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {showResults && searchResults.length === 0 && !isSearching && searchQuery.length > 2 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
            <Text className="text-gray-500 text-center">No addresses found. Try a different search term.</Text>
          </div>
        )}
      </div>

      <Text className="text-sm text-gray-600">
        💡 Try searching with area names, landmarks, or PIN codes for better results
      </Text>
    </div>
  )
}

export default AddressSearchInput
