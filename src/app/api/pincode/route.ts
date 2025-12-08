import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const pincode = searchParams.get('pincode')

  console.log('🔍 Pincode API called with:', pincode)

  if (!pincode) {
    return NextResponse.json({ error: 'Pincode is required' }, { status: 400 })
  }

  if (pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ error: 'Invalid pincode format. Must be 6 digits.' }, { status: 400 })
  }

  const delhiveryToken = process.env.DELHIVERY_API_TOKEN
  console.log('🔑 Token exists:', !!delhiveryToken)
  console.log('🔑 Token length:', delhiveryToken?.length)
  console.log('🔑 Token preview:', delhiveryToken?.substring(0, 8) + '...')

  if (!delhiveryToken) {
    return NextResponse.json({ error: 'API configuration error' }, { status: 500 })
  }

  try {
    const apiUrl = `https://track.delhivery.com/c/api/pin-codes/json/?filter_codes=${pincode}`
    console.log('🌐 Making request to:', apiUrl)
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${delhiveryToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    })

    console.log('📡 Response status:', response.status)
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ API Error Response:', errorText)
      
      // Provide more specific error messages
      if (response.status === 401) {
        return NextResponse.json(
          { 
            error: 'Authentication failed with Delhivery API. Please check API token.',
            details: 'The API token may be invalid, expired, or incorrectly formatted.',
            status: response.status
          },
          { status: 401 }
        )
      }
      
      return NextResponse.json(
        { 
          error: `Delhivery API request failed with status: ${response.status}`,
          details: errorText
        },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log('✅ API Success:', data)
    return NextResponse.json(data)

  } catch (error) {
    console.error('💥 Fetch Error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch pincode data from Delhivery API',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}