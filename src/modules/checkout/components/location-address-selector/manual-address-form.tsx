'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import CountrySelect from "../country-select"

interface ManualAddressFormProps {
  customer: HttpTypes.StoreCustomer | null
  cart: HttpTypes.StoreCart | null
  onAddressChange: (address: any) => void
  currentAddress?: any
}



const ManualAddressForm: React.FC<ManualAddressFormProps> = ({
  customer,
  cart,
  onAddressChange,
  currentAddress
}) => {
  const [formData, setFormData] = useState({
    first_name: currentAddress?.first_name || customer?.first_name || "",
    last_name: currentAddress?.last_name || customer?.last_name || "",
    address_1: currentAddress?.address_1 || "",
    company: currentAddress?.company || "",
    postal_code: currentAddress?.postal_code || "",
    city: currentAddress?.city || "",
    country_code: currentAddress?.country_code || "in",
    province: currentAddress?.province || "",
    phone: currentAddress?.phone || customer?.phone || "",
  })



  // Memoize the address change handler to prevent infinite loops
  const handleAddressChange = useCallback(() => {
    onAddressChange(formData)
  }, [formData, onAddressChange])

  useEffect(() => {
    handleAddressChange()
  }, [handleAddressChange])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // Special handling for postal_code to limit to 6 digits
    if (name === 'postal_code') {
      // Only allow numeric input and limit to 6 characters
      const numericValue = value.replace(/\D/g, '').slice(0, 6)
      
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First name"
          name="first_name"
          autoComplete="given-name"
          value={formData.first_name}
          onChange={handleChange}
          minLength={2}
          required
        />
        <Input
          label="Last name"
          name="last_name"
          autoComplete="family-name"
          value={formData.last_name}
          onChange={handleChange}
          minLength={2}
          required
        />
      </div>

      <Input
        label="Address Line 1"
        name="address_1"
        autoComplete="address-line1"
        value={formData.address_1}
        onChange={handleChange}
        minLength={5}
        required
      />

      <Input
        label="Company (Optional)"
        name="company"
        value={formData.company}
        onChange={handleChange}
        autoComplete="organization"
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <Input
            label="PIN Code"
            name="postal_code"
            autoComplete="postal-code"
            value={formData.postal_code}
            onChange={handleChange}
            maxLength={6}
            pattern="\d{6}"
            inputMode="numeric"
            required
          />
          <p className="text-gray-500 text-xs mt-1">
            💡 Enter exactly 6-digit PIN code
          </p>
        </div>
        <Input
          label="City"
          name="city"
          autoComplete="address-level2"
          value={formData.city}
          onChange={handleChange}
          minLength={2}
          required
        />
      </div>



      <div className="grid grid-cols-2 gap-4">
        <CountrySelect
          name="country_code"
          autoComplete="country"
          region={cart?.region}
          value={formData.country_code}
          onChange={handleChange}
          required
        />
        <Input
          label="State"
          name="province"
          autoComplete="address-level1"
          value={formData.province}
          onChange={handleChange}
          minLength={2}
          required
        />
      </div>

      <Input
        label="Phone Number"
        name="phone"
        type="tel"
        autoComplete="tel"
        value={formData.phone}
        onChange={handleChange}
        required
      />
    </div>
  )
}

export default ManualAddressForm
