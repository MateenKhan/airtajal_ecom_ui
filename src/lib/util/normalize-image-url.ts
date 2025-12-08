export function normalizeImageUrl(url?: string | null): string | undefined {
  if (!url) return url ?? undefined
  try {
    // Use the same backend URL as the SDK configuration
    const backend = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || 
                   process.env.MEDUSA_BACKEND_URL || 
                   "http://localhost:9000"
    const backendUrl = new URL(backend)
    
    // If absolute URL and points to localhost:9000, rewrite to backend base
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const u = new URL(url)
      if (u.hostname === "localhost" && (u.port === "9000" || u.port === "")) {
        u.protocol = backendUrl.protocol
        u.hostname = backendUrl.hostname
        u.port = backendUrl.port
        return u.toString()
      }
      return url
    }
    // If relative path like /static/..., prefix with backend base
    if (url.startsWith("/")) {
      return new URL(url, backend).toString()
    }
    return url
  } catch {
    return url
  }
}




