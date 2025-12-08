"use client"

import { useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"
import { ChevronDownMini } from "@medusajs/icons"
import { Text, clx, Input, Button } from "@medusajs/ui"

type PriceRangeFilterProps = {
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const PriceRangeFilter = ({
  setQueryParams,
  "data-testid": dataTestId,
}: PriceRangeFilterProps) => {
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")

  const selectedMinPrice = searchParams.get("price_min")
  const selectedMaxPrice = searchParams.get("price_max")

  // Initialize state from URL params
  useEffect(() => {
    setMinPrice(selectedMinPrice || "")
    setMaxPrice(selectedMaxPrice || "")
  }, [selectedMinPrice, selectedMaxPrice])

  const handleApplyPriceFilter = () => {
    if (minPrice) {
      setQueryParams("price_min", minPrice)
    } else {
      setQueryParams("price_min", "")
    }

    if (maxPrice) {
      setQueryParams("price_max", maxPrice)
    } else {
      setQueryParams("price_max", "")
    }
  }

  const handleClearPriceFilter = () => {
    setMinPrice("")
    setMaxPrice("")
    setQueryParams("price_min", "")
    setQueryParams("price_max", "")
  }

  const handlePresetRange = (min: string, max: string) => {
    setMinPrice(min)
    setMaxPrice(max)
    setQueryParams("price_min", min)
    setQueryParams("price_max", max)
  }

  const hasActivePriceFilter = selectedMinPrice || selectedMaxPrice

  const priceRanges = [
    { label: "Under ₹500", min: "0", max: "500" },
    { label: "₹500 - ₹1,000", min: "500", max: "1000" },
    { label: "₹1,000 - ₹2,500", min: "1000", max: "2500" },
    { label: "₹2,500 - ₹5,000", min: "2500", max: "5000" },
    { label: "Over ₹5,000", min: "5000", max: "" },
  ]

  return (
    <div className="flex flex-col gap-y-3" data-testid={dataTestId}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full"
      >
        <Text className="txt-compact-small-plus text-ui-fg-muted">Price Range</Text>
        <ChevronDownMini
          className={clx("transition-transform text-ui-fg-muted", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div className="flex flex-col gap-y-4">
          {/* Preset price ranges */}
          <div className="flex flex-col gap-y-2">
            <Text className="text-xs text-ui-fg-muted">Quick Select</Text>
            {priceRanges.map((range) => (
              <button
                key={range.label}
                onClick={() => handlePresetRange(range.min, range.max)}
                className={clx(
                  "text-left text-sm py-1 px-2 rounded hover:bg-ui-bg-subtle transition-colors",
                  {
                    "text-ui-fg-base font-medium": 
                      selectedMinPrice === range.min && selectedMaxPrice === range.max,
                    "text-ui-fg-subtle": 
                      !(selectedMinPrice === range.min && selectedMaxPrice === range.max),
                  }
                )}
                data-testid="price-preset"
              >
                {range.label}
              </button>
            ))}
          </div>

          {/* Custom price range inputs */}
          <div className="flex flex-col gap-y-3 pt-3 border-t border-ui-border-base">
            <Text className="text-xs text-ui-fg-muted">Custom Range</Text>
            <div className="flex gap-x-2 items-center">
              <Input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="text-sm"
                min="0"
                step="0.01"
              />
              <Text className="text-ui-fg-muted">-</Text>
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="text-sm"
                min="0"
                step="0.01"
              />
            </div>
            <div className="flex gap-x-2">
              <Button
                size="small"
                variant="secondary"
                onClick={handleApplyPriceFilter}
                className="flex-1"
                disabled={!minPrice && !maxPrice}
              >
                Apply
              </Button>
              <Button
                size="small"
                variant="transparent"
                onClick={handleClearPriceFilter}
                className="flex-1"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Show active price filter */}
      {hasActivePriceFilter && (
        <div className="text-xs text-ui-fg-subtle">
          Price: {selectedMinPrice && `₹${selectedMinPrice}`}
          {selectedMinPrice && selectedMaxPrice && " - "}
          {selectedMaxPrice && `₹${selectedMaxPrice}`}
          {selectedMinPrice && !selectedMaxPrice && "+"}
          {!selectedMinPrice && selectedMaxPrice && `Under ₹${selectedMaxPrice}`}
        </div>
      )}
    </div>
  )
}

export default PriceRangeFilter