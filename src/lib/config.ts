import Medusa from "@medusajs/js-sdk"

// Use consistent URL for both server and client to prevent hydration mismatch
const MEDUSA_BACKEND_URL = 
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 
  process.env.MEDUSA_BACKEND_URL || 
  "http://localhost:9000"

// Debug logging to ensure consistent URL usage
console.log("SDK Config - Backend URL:", MEDUSA_BACKEND_URL)
console.log("SDK Config - Publishable Key:", process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY?.substring(0, 12) + "...")

export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})
