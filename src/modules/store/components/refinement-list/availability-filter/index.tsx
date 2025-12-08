"use client"

import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { ChevronDownMini } from "@medusajs/icons"
import { Text, clx } from "@medusajs/ui"
import FilterRadioGroup from "@modules/common/components/filter-radio-group"

type AvailabilityFilterProps = {
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const availabilityOptions = [
  {
    value: "all",
    label: "All Products",
  },
  {
    value: "in_stock",
    label: "In Stock",
  },
  {
    value: "out_of_stock",
    label: "Out of Stock",
  },
  {
    value: "low_stock",
    label: "Low Stock (< 10)",
  },
]

const AvailabilityFilter = ({
  setQueryParams,
  "data-testid": dataTestId,
}: AvailabilityFilterProps) => {
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  const selectedAvailability = searchParams.get("availability") || "all"

  const handleAvailabilityChange = (value: string) => {
    if (value === "all") {
      setQueryParams("availability", "")
    } else {
      setQueryParams("availability", value)
    }
  }

  const selectedOption = availabilityOptions.find(option => 
    option.value === selectedAvailability
  )

  return (
    <div className="flex flex-col gap-y-3" data-testid={dataTestId}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full"
      >
        <Text className="txt-compact-small-plus text-ui-fg-muted">Availability</Text>
        <ChevronDownMini
          className={clx("transition-transform text-ui-fg-muted", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div className="flex flex-col gap-y-2">
          <FilterRadioGroup
            title=""
            items={availabilityOptions}
            value={selectedAvailability}
            handleChange={handleAvailabilityChange}
            data-testid="availability-filter-options"
          />
        </div>
      )}

      {/* Show selected availability */}
      {selectedAvailability !== "all" && selectedOption && (
        <div className="text-xs text-ui-fg-subtle">
          Filter: <span className="font-medium">{selectedOption.label}</span>
        </div>
      )}
    </div>
  )
}

export default AvailabilityFilter