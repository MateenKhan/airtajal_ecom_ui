import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lon = searchParams.get('lon')
  const address = searchParams.get('address')
  const type = searchParams.get('type') // 'reverse' or 'forward'

  try {
    let nominatimUrl: string

    if (type === 'reverse' && lat && lon) {
      // Reverse geocoding: coordinates to address
      nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&accept-language=en&zoom=16`
    } else if (type === 'forward' && address) {
      // Forward geocoding: address to coordinates
      const encodedAddress = encodeURIComponent(address)
      nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&countrycodes=in&limit=1&addressdetails=1`
    } else {
      return NextResponse.json(
        { error: 'Invalid parameters. Required: type=reverse&lat=X&lon=Y or type=forward&address=X' },
        { status: 400 }
      )
    }

    const response = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'MedusaStorefront/1.0 (your-email@domain.com)', // Required by Nominatim
      },
    })

    if (!response.ok) {
      throw new Error(`Nominatim API error: ${response.status}`)
    }

    const data = await response.json()
    
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400', // Cache for 1 hour
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Geocoding service unavailable' },
      { status: 503 }
    )
  }
}
