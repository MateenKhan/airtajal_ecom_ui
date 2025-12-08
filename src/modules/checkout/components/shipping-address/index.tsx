import { HttpTypes } from "@medusajs/types"
import { Container } from "@medusajs/ui"
import Checkbox from "@modules/common/components/checkbox"
import Input from "@modules/common/components/input"
import { mapKeys } from "lodash"
import React, { useEffect, useMemo, useState, useCallback } from "react"
import AddressSelect from "../address-select"
import LocationAddressSelector from "../location-address-selector"


const ShippingAddress = ({
  customer,
  cart,
  checked,
  onChange,
}: {
  customer: HttpTypes.StoreCustomer | null
  cart: HttpTypes.StoreCart | null
  checked: boolean
  onChange: () => void
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({
    "shipping_address.first_name": cart?.shipping_address?.first_name || "",
    "shipping_address.last_name": cart?.shipping_address?.last_name || "",
    "shipping_address.address_1": cart?.shipping_address?.address_1 || "",
    "shipping_address.company": cart?.shipping_address?.company || "",
    "shipping_address.postal_code": cart?.shipping_address?.postal_code || "",
    "shipping_address.city": cart?.shipping_address?.city || "",
    "shipping_address.country_code": cart?.shipping_address?.country_code || "in",
    "shipping_address.province": cart?.shipping_address?.province || "",
    "shipping_address.phone": cart?.shipping_address?.phone || "",
    email: cart?.email || "",
  })

  const countriesInRegion = useMemo(
    () => cart?.region?.countries?.map((c) => c.iso_2),
    [cart?.region]
  )

  // check if customer has saved addresses that are in the current region
  const addressesInRegion = useMemo(
    () =>
      customer?.addresses.filter(
        (a) => a.country_code && countriesInRegion?.includes(a.country_code)
      ),
    [customer?.addresses, countriesInRegion]
  )

  const handleLocationAddressSelect = useCallback((address: any) => {
    setFormData(prev => ({
      ...prev,
      "shipping_address.first_name": address.first_name || prev["shipping_address.first_name"],
      "shipping_address.last_name": address.last_name || prev["shipping_address.last_name"],
      "shipping_address.address_1": address.address_1 || "",
      "shipping_address.company": address.company || "",
      "shipping_address.postal_code": address.postal_code || "",
      "shipping_address.city": address.city || "",
      "shipping_address.country_code": address.country_code || "in",
      "shipping_address.province": address.province || "",
      "shipping_address.phone": address.phone || prev["shipping_address.phone"],
    }))
  }, [])

  const setFormAddress = useCallback((
    address?: HttpTypes.StoreCartAddress,
    email?: string
  ) => {
    address &&
      setFormData((prevState: Record<string, any>) => ({
        ...prevState,
        "shipping_address.first_name": address?.first_name || "",
        "shipping_address.last_name": address?.last_name || "",
        "shipping_address.address_1": address?.address_1 || "",
        "shipping_address.company": address?.company || "",
        "shipping_address.postal_code": address?.postal_code || "",
        "shipping_address.city": address?.city || "",
        "shipping_address.country_code": address?.country_code || "",
        "shipping_address.province": address?.province || "",
        "shipping_address.phone": address?.phone || "",
      }))

    email &&
      setFormData((prevState: Record<string, any>) => ({
        ...prevState,
        email: email,
      }))
  }, [])

  useEffect(() => {
    if (cart && cart.shipping_address) {
      setFormAddress(cart?.shipping_address, cart?.email)
    }

    if (cart && !cart.email && customer?.email) {
      setFormData(prev => ({
        ...prev,
        email: customer.email
      }))
    }
  }, [cart, setFormAddress, customer?.email])

  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    e.preventDefault()
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }, [formData])

  const currentAddressForLocation = useMemo(() => {
    const mapped = mapKeys(formData, (_, key) => key.replace("shipping_address.", ""))
    return mapped
  }, [formData])



  return (
    <>
      {customer && (addressesInRegion?.length || 0) > 0 && (
        <Container className="mb-6 flex flex-col gap-y-4 p-5">
          <p className="text-small-regular">
            {`Hi ${customer.first_name}, do you want to use one of your saved addresses?`}
          </p>
          <AddressSelect
            addresses={customer.addresses}
            addressInput={
              mapKeys(formData, (_, key) =>
                key.replace("shipping_address.", "")
              ) as HttpTypes.StoreCartAddress
            }
            onSelect={setFormAddress}
          />
        </Container>
      )}
      
      {/* Location-Based Address Selector */}
      <LocationAddressSelector
        customer={customer}
        cart={cart}
        onAddressSelect={handleLocationAddressSelect}
        currentAddress={currentAddressForLocation}
      />

      {/* Hidden inputs to ensure form data is submitted */}
      <input
        type="hidden"
        name="shipping_address.first_name"
        value={formData["shipping_address.first_name"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.last_name"
        value={formData["shipping_address.last_name"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.address_1"
        value={formData["shipping_address.address_1"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.company"
        value={formData["shipping_address.company"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.postal_code"
        value={formData["shipping_address.postal_code"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.city"
        value={formData["shipping_address.city"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.country_code"
        value={formData["shipping_address.country_code"] || "in"}
      />
      <input
        type="hidden"
        name="shipping_address.province"
        value={formData["shipping_address.province"] || ""}
      />
      <input
        type="hidden"
        name="shipping_address.phone"
        value={formData["shipping_address.phone"] || ""}
      />

      <div className="my-8">
        <Checkbox
          label="Billing address same as shipping address"
          name="same_as_billing"
          checked={checked}
          onChange={onChange}
          data-testid="billing-address-checkbox"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Input
          label="Email"
          name="email"
          type="email"
          title="Enter a valid email address."
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
          data-testid="shipping-email-input"
        />
        <Input
          label="Phone"
          name="shipping_address.phone"
          autoComplete="tel"
          value={formData["shipping_address.phone"]}
          onChange={handleChange}
          data-testid="shipping-phone-input"
        />
      </div>


    </>
  )
}

export default ShippingAddress
