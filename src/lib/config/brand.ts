export function getStoreName(): string {
  const envName = process.env.NEXT_PUBLIC_STORE_NAME || process.env.NEXT_PUBLIC_BRAND_NAME || undefined
  if (typeof window === "undefined") {
    return envName || "AIRTAJAL"
  }
  try {
    const stored = localStorage.getItem("storeName")
    if (stored) return stored
  } catch {}
  return envName || "AIRTAJAL"
}

export function setStoreName(name: string) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("storeName", name)
      const evt = new CustomEvent("storeNameChanged", { detail: { name } })
      globalThis.dispatchEvent(evt)
    } catch {}
  }
}
