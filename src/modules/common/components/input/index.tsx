import { Label } from "@medusajs/ui"
import React, { useEffect, useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type, name, label, touched, required, topLabel, onChange, ...props }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [inputType, setInputType] = useState(type)

    // Check if this is a phone input
    const isPhoneInput = name.includes('phone') || type === 'tel'

    useEffect(() => {
      if (type === "password" && showPassword) {
        setInputType("text")
      }

      if (type === "password" && !showPassword) {
        setInputType("password")
      }
    }, [type, showPassword])

    useImperativeHandle(ref, () => inputRef.current!)

    // Handle phone number input validation
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isPhoneInput) {
        // Remove all non-numeric characters
        let value = e.target.value.replace(/\D/g, '')
        
        // Limit to 10 digits for Indian mobile numbers
        if (value.length > 10) {
          value = value.slice(0, 10)
        }
        
        // Update the input value
        e.target.value = value
      }
      
      // Call the original onChange handler
      if (onChange) {
        onChange(e)
      }
    }

    return (
      <div className="flex flex-col w-full">
        {topLabel && (
          <Label className="mb-2 txt-compact-medium-plus">{topLabel}</Label>
        )}
        <div className="flex relative z-0 w-full txt-compact-medium">
          <input
            type={isPhoneInput ? "tel" : inputType}
            name={name}
            placeholder=" "
            required={required}
            pattern={isPhoneInput ? "[0-9]{10}" : undefined}
            maxLength={isPhoneInput ? 10 : undefined}
            inputMode={isPhoneInput ? "numeric" : undefined}
            className="pt-4 pb-1 block w-full h-11 px-4 mt-0 bg-ui-bg-field border rounded-md appearance-none focus:outline-none focus:ring-0 focus:shadow-borders-interactive-with-active border-ui-border-base hover:bg-ui-bg-field-hover"
            onChange={handlePhoneChange}
            {...props}
            ref={inputRef}
          />
          <label
            htmlFor={name}
            onClick={() => inputRef.current?.focus()}
            className="flex items-center justify-center mx-3 px-1 transition-all absolute duration-300 top-3 -z-1 origin-0 text-ui-fg-subtle"
          >
            {label}
            {required && <span className="text-rose-500">*</span>}
            {isPhoneInput && (
              <span className="text-xs text-gray-400 ml-1">(10 digits)</span>
            )}
          </label>
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-ui-fg-subtle px-4 focus:outline-none transition-all duration-150 outline-none focus:text-ui-fg-base absolute right-0 top-3"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
        {isPhoneInput && (
          <div className="text-xs text-gray-500 mt-1">
            Enter 10-digit mobile number (numbers only)
          </div>
        )}
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
