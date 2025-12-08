import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

// Simple in-memory cache for shipping costs (since this is frontend API)
interface CachedShippingData {
  shipping_cost: number
  breakdown: any
  calculated_at: string
  expires_at: string
  cache_key: string
}

const shippingCache = new Map<string, CachedShippingData>()
const CACHE_TTL_MINUTES = 15

interface DelhiveryShippingResponse {
  charge_ROV: number
  charge_REATTEMPT: number
  charge_RTO: number
  charge_MPS: number
  charge_pickup: number
  charge_CWH: number
  tax_data: {
    swacch_bharat_tax: number
    IGST: number
    SGST: number
    service_tax: number
    krishi_kalyan_cess: number
    CGST: number
  }
  charge_DEMUR: number
  charge_AWB: number
  zone: string
  wt_rule_id: any
  charge_AIR: number
  charge_FSC: number
  charge_LABEL: number
  charge_COD: number
  status: string
  charge_PEAK: number
  charge_POD: number
  charge_LM: number
  adhoc_data: any
  charge_CCOD: number
  gross_amount: number
  charge_E2E: number
  charge_DTO: number
  charge_COVID: number
  zonal_cl: any
  charge_DL: number
  total_amount: number
  charge_DPH: number
  charge_FOD: number
  charge_DOCUMENT: number
  charge_WOD: number
  charge_INS: number
  charge_FS: number
  charge_CNC: number
  charge_FOV: number
  charge_QC: number
  charged_weight: number
}

// Helper function to generate cache key
function generateCacheKey(destination_pincode: string, origin_pincode: string, weight: string, payment_mode: string): string {
  const keyData = `${destination_pincode}-${origin_pincode}-${weight}-${payment_mode}`
  return crypto.createHash('md5').update(keyData).digest('hex')
}

// Helper function to check if cache entry is expired
function isCacheExpired(cachedData: CachedShippingData): boolean {
  const now = new Date()
  const expiresAt = new Date(cachedData.expires_at)
  return now > expiresAt
}

// Helper function to clean expired cache entries
function cleanExpiredCache(): void {
  const now = new Date()
  let cleanedCount = 0
  
  shippingCache.forEach((data, key) => {
    if (isCacheExpired(data)) {
      shippingCache.delete(key)
      cleanedCount++
    }
  })
  
  if (cleanedCount > 0) {
    
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const destination_pincode = searchParams.get('d_pin')
    const origin_pincode = searchParams.get('o_pin')
    const weight = searchParams.get('cgm')
    const payment_mode = searchParams.get('pt')

    // Validation
    if (!destination_pincode || !origin_pincode || !weight || !payment_mode) {
      return NextResponse.json(
        { error: 'Missing required parameters: d_pin, o_pin, cgm, pt' },
        { status: 400 }
      )
    }

    if (destination_pincode.length !== 6 || !/^\d{6}$/.test(destination_pincode)) {
      return NextResponse.json({ error: 'Invalid destination pincode format. Must be 6 digits.' }, { status: 400 })
    }

    if (origin_pincode.length !== 6 || !/^\d{6}$/.test(origin_pincode)) {
      return NextResponse.json({ error: 'Invalid origin pincode format. Must be 6 digits.' }, { status: 400 })
    }

    // Generate cache key
    const cacheKey = generateCacheKey(destination_pincode, origin_pincode, weight, payment_mode)
    
    // Check cache first
    const cachedData = shippingCache.get(cacheKey)
    if (cachedData && !isCacheExpired(cachedData)) {
      return NextResponse.json({
        shipping_cost: cachedData.shipping_cost,
        breakdown: cachedData.breakdown,
        cached: true,
        calculated_at: cachedData.calculated_at
      })
    }

    // Clean expired entries periodically
    if (Math.random() < 0.1) { // 10% chance to clean on each request
      cleanExpiredCache()
    }

    

    const delhiveryToken = process.env.DELHIVERY_API_TOKEN

    if (!delhiveryToken) {
      return NextResponse.json({ error: 'API configuration error' }, { status: 500 })
    }

    // Build API URL with parameters exactly as specified by user
    const apiUrl = new URL('https://track.delhivery.com/api/kinko/v1/invoice/charges/.json')
    apiUrl.searchParams.append('md', 'E') // Mode: Express
    apiUrl.searchParams.append('ss', 'Delivered') // Service type
    apiUrl.searchParams.append('d_pin', destination_pincode)
    apiUrl.searchParams.append('o_pin', origin_pincode)
    apiUrl.searchParams.append('cgm', weight) // Weight in grams
    apiUrl.searchParams.append('pt', payment_mode)

    const response = await fetch(apiUrl.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Token ${delhiveryToken}`,
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Delhivery API request failed with status: ${response.status}` },
        { status: response.status }
      )
    }

    const data: DelhiveryShippingResponse[] = await response.json()
    
    // Extract the shipping cost from the response array
    const shippingInfo = data[0] // Get first (and typically only) item from array
    
    if (!shippingInfo) {
      return NextResponse.json(
        { error: 'No shipping cost data available for the given pincodes' },
        { status: 404 }
      )
    }

    // Calculate tax totals
    const taxData = shippingInfo.tax_data || {}
    const totalTax = (taxData.CGST || 0) + (taxData.SGST || 0) + (taxData.IGST || 0)

    // Build response with breakdown
    const breakdown = {
      gross_amount: shippingInfo.gross_amount,
      delivery_charge: shippingInfo.charge_DL,
      fuel_surcharge: shippingInfo.charge_FSC,
      peak_charge: shippingInfo.charge_PEAK,
      handling_charge: shippingInfo.charge_DPH,
      cod_charges: shippingInfo.charge_COD,
      taxes: {
        cgst: taxData.CGST || 0,
        sgst: taxData.SGST || 0,
        igst: taxData.IGST || 0,
        total_tax: totalTax
      },
      zone: shippingInfo.zone,
      charged_weight: shippingInfo.charged_weight,
      total_amount: shippingInfo.total_amount
    }

    const result = {
      shipping_cost: shippingInfo.total_amount,
      breakdown: breakdown,
      cached: false,
      calculated_at: new Date().toISOString()
    }

    // Cache the result
    const now = new Date()
    const expiresAt = new Date(now.getTime() + CACHE_TTL_MINUTES * 60 * 1000)
    
    const cacheData: CachedShippingData = {
      shipping_cost: shippingInfo.total_amount,
      breakdown: breakdown,
      calculated_at: result.calculated_at,
      expires_at: expiresAt.toISOString(),
      cache_key: cacheKey
    }
    
    shippingCache.set(cacheKey, cacheData)

    return NextResponse.json(result)

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to calculate shipping cost' },
      { status: 500 }
    )
  }
}
