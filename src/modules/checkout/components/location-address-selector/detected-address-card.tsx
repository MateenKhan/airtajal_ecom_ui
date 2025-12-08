'use client'

import React from 'react'
import { Button, Text } from "@medusajs/ui"
import { MapPin, RefreshCw, CheckCircle } from "lucide-react"
import { AddressFromLocation } from '@lib/util/location'

interface DetectedAddressCardProps {
  address: AddressFromLocation
  onUse: (e: React.MouseEvent) => void
  onRetry: (e: React.MouseEvent) => void
}

const DetectedAddressCard: React.FC<DetectedAddressCardProps> = ({
  address,
  onUse,
  onRetry
}) => {
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <CheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
        <div className="flex-1">
          <Text className="text-green-700 font-medium mb-2">Location Found</Text>
          <div className="space-y-1 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 flex-shrink-0" />
              <div>
                <Text className="text-sm font-medium">
                  {address.locality}{address.postal_code && `, ${address.postal_code}`}
                </Text>
                <Text className="text-xs text-gray-600 mt-1">
                  {address.administrative_area_level_1}
                </Text>
                <Text className="text-xs text-gray-500 mt-1 line-clamp-2">
                  {address.formatted_address}
                </Text>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button type="button" size="small" onClick={onUse}>
              Use This Address
            </Button>
            <Button type="button" size="small" variant="secondary" onClick={onRetry}>
              <RefreshCw size={14} />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DetectedAddressCard