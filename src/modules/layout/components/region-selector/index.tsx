"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import { ChevronDownMini } from "@medusajs/icons"
import ReactCountryFlag from "react-country-flag"

const RegionSelector = () => {
  const [regions, setRegions] = useState<HttpTypes.StoreRegion[]>([])
  const [currentRegion, setCurrentRegion] = useState<string>("")
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const regionsData = await listRegions()
        setRegions(regionsData || [])
        
        // Get current country code from URL
        const countryCode = pathname.split("/")[1]
        if (countryCode) {
          setCurrentRegion(countryCode.toUpperCase())
        }
      } catch (error) {
        console.error("Failed to fetch regions:", error)
      }
    }

    fetchRegions()
  }, [pathname])

  const handleRegionChange = (countryCode: string) => {
    const newPath = pathname.replace(`/${pathname.split("/")[1]}`, `/${countryCode.toLowerCase()}`)
    router.push(newPath)
    setIsOpen(false)
  }

  const getCountryName = (countryCode: string) => {
    const countryNames: Record<string, string> = {
      IN: "India",
      GB: "United Kingdom",
      DE: "Germany",
      FR: "France",
      ES: "Spain",
      IT: "Italy",
      DK: "Denmark",
      SE: "Sweden",
    }
    return countryNames[countryCode] || countryCode
  }

  const getCurrencySymbol = (region: HttpTypes.StoreRegion) => {
    const symbols: Record<string, string> = {
      inr: "₹",
      eur: "€",
      usd: "$",
      gbp: "£",
    }
    return symbols[region.currency_code] || region.currency_code.toUpperCase()
  }

  // Get all available countries from regions, prioritizing India first
  const availableCountries = regions.flatMap(region => 
    region.countries?.map(country => ({
      code: country.iso_2?.toUpperCase() || "",
      name: getCountryName(country.iso_2?.toUpperCase() || ""),
      region: region,
      currency: getCurrencySymbol(region)
    })) || []
  ).sort((a, b) => {
    // India first, then alphabetically
    if (a.code === 'IN') return -1
    if (b.code === 'IN') return 1
    return a.name.localeCompare(b.name)
  })

  if (availableCountries.length === 0) {
    return null
  }

  const currentRegionData = availableCountries.find((country) => country.code === currentRegion)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm bg-ui-bg-base border border-ui-border-base rounded-md hover:bg-ui-bg-subtle transition-colors"
      >
        {currentRegion && (
          <ReactCountryFlag
            countryCode={currentRegion}
            svg
            style={{
              width: '1.25em',
              height: '1.25em',
            }}
          />
        )}
        <span className="hidden sm:inline">
          {getCountryName(currentRegion)}
        </span>
        <span className="text-xs text-ui-fg-muted font-semibold">
          {currentRegionData ? currentRegionData.currency : ''}
        </span>
        <ChevronDownMini className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-ui-bg-base border border-ui-border-base rounded-md shadow-elevation-modal min-w-[200px] z-50">
          <div className="py-1">
            {availableCountries.map((country) => (
              <button
                key={country.code}
                onClick={() => handleRegionChange(country.code)}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-ui-bg-subtle transition-colors ${
                  currentRegion === country.code ? 'bg-ui-bg-subtle' : ''
                }`}
              >
                <ReactCountryFlag
                  countryCode={country.code}
                  svg
                  style={{
                    width: '1.25em',
                    height: '1.25em',
                  }}
                />
                <span className="flex-1 text-left">{country.name}</span>
                <span className="text-ui-fg-muted text-xs font-medium">
                  {country.currency}
                </span>
                {country.code === 'IN' && (
                  <span className="text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                    Default
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

export default RegionSelector