import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"

// This endpoint allows manual cache invalidation for testing/emergency situations
export async function POST(request: NextRequest) {
  try {
    // Simple admin authentication (you should enhance this with proper admin auth)
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CACHE_INVALIDATION_SECRET
    
    if (!expectedToken) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }
    
    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { tags, action = 'invalidate' } = body

    if (!tags || !Array.isArray(tags)) {
      return NextResponse.json({ error: 'Tags array is required' }, { status: 400 })
    }

    const invalidatedTags: string[] = []

    if (action === 'invalidate') {
      for (const tag of tags) {
        revalidateTag(tag)
        invalidatedTags.push(tag)
      }
    } else if (action === 'invalidate-all') {
      // Invalidate all common cache tags
      const allTags = ['products', 'collections', 'categories', 'regions', 'carts', 'orders', 'fulfillment']
      for (const tag of allTags) {
        revalidateTag(tag)
        invalidatedTags.push(tag)
      }
    }

    console.log(`🧹 Manual cache invalidation completed for tags: ${invalidatedTags.join(', ')}`)

    return NextResponse.json({
      message: 'Cache invalidated successfully',
      action,
      invalidatedTags,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error in manual cache invalidation:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ 
    status: 'Manual cache invalidation endpoint is healthy',
    availableActions: ['invalidate', 'invalidate-all'],
    timestamp: new Date().toISOString()
  })
}