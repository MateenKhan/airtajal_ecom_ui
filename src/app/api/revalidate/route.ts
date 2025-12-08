import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"

// Define which entities should trigger which cache tags to be invalidated
const CACHE_INVALIDATION_MAP = {
  // Product-related events
  'product.created': ['products', 'collections'],
  'product.updated': ['products', 'collections'],  
  'product.deleted': ['products', 'collections'],
  
  // Collection-related events
  'collection.created': ['collections', 'products'],
  'collection.updated': ['collections', 'products'],
  'collection.deleted': ['collections', 'products'],
  
  // Category-related events
  'product_category.created': ['categories', 'products'],
  'product_category.updated': ['categories', 'products'],
  'product_category.deleted': ['categories', 'products'],
  
  // Region-related events
  'region.created': ['regions', 'products', 'carts', 'payment_providers'],
  'region.updated': ['regions', 'products', 'carts', 'payment_providers'],
  'region.deleted': ['regions', 'products', 'carts', 'payment_providers'],
  
  // Inventory-related events
  'inventory_item.created': ['products'],
  'inventory_item.updated': ['products'],
  'inventory_item.deleted': ['products'],
  
  // Price-related events
  'price_list.created': ['products'],
  'price_list.updated': ['products'],
  'price_list.deleted': ['products'],
  
  // Promotion-related events
  'promotion.created': ['products', 'carts'],
  'promotion.updated': ['products', 'carts'],
  'promotion.deleted': ['products', 'carts'],
  
  // Payment-related events
  'payment.completed': ['carts', 'orders', 'payment_providers'],
  'payment.failed': ['carts', 'payment_providers'],
  'payment.authorized': ['carts', 'orders'],
  'payment.captured': ['orders'],
  'payment.refunded': ['orders'],
  
  // Order-related events
  'order.created': ['orders', 'carts'],
  'order.updated': ['orders'],
  'order.cancelled': ['orders'],
  'order.completed': ['orders'],
  'order.shipped': ['orders'],
  'order.delivered': ['orders'],
  
  // Cart-related events (when cart converts to order)
  'cart.completed': ['carts', 'orders'],
  
  // Payment provider events
  'payment_provider.updated': ['payment_providers', 'carts'],
  
  // Customer-related events
  'customer.created': ['customers'],
  'customer.updated': ['customers'],
  'customer.deleted': ['customers'],
  
  // Fulfillment-related events
  'fulfillment.created': ['fulfillment', 'orders'],
  'fulfillment.updated': ['fulfillment', 'orders'],
  'fulfillment.cancelled': ['fulfillment', 'orders'],
  'fulfillment.shipped': ['fulfillment', 'orders'],
  
  // Shipping-related events
  'shipping_option.created': ['shippingOptions', 'fulfillment'],
  'shipping_option.updated': ['shippingOptions', 'fulfillment'],
  'shipping_option.deleted': ['shippingOptions', 'fulfillment'],
  
  // Stock location events
  'stock_location.created': ['products', 'fulfillment'],
  'stock_location.updated': ['products', 'fulfillment'],
  'stock_location.deleted': ['products', 'fulfillment'],
  
  // Tax-related events
  'tax_region.created': ['regions', 'products'],
  'tax_region.updated': ['regions', 'products'],
  'tax_region.deleted': ['regions', 'products'],
  
  // Currency-related events
  'currency.updated': ['regions', 'products', 'carts'],
  
  // Store-related events
  'store.updated': ['regions', 'products', 'carts', 'payment_providers'],
}

export async function POST(request: NextRequest) {
  try {
    // Verify the request is coming from your Medusa backend
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CACHE_INVALIDATION_SECRET
    
    if (!expectedToken) {
      console.error('CACHE_INVALIDATION_SECRET environment variable not set')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }
    
    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
      console.error('Unauthorized cache invalidation attempt')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { eventName, data, cacheId } = body

    if (!eventName) {
      return NextResponse.json({ error: 'Event name is required' }, { status: 400 })
    }

    console.log(`Cache invalidation request received for event: ${eventName}`)

    // Get cache tags to invalidate for this event
    const tagsToInvalidate = CACHE_INVALIDATION_MAP[eventName as keyof typeof CACHE_INVALIDATION_MAP] || []
    
    if (tagsToInvalidate.length === 0) {
      console.log(`No cache invalidation configured for event: ${eventName}`)
      return NextResponse.json({ message: 'No cache invalidation needed', eventName }, { status: 200 })
    }

    // If cacheId is provided, invalidate for specific user session
    // Otherwise, invalidate all cache instances (global invalidation)
    const invalidatedTags: string[] = []
    
    if (cacheId) {
      // Invalidate cache for specific session
      for (const tag of tagsToInvalidate) {
        const fullTag = `${tag}-${cacheId}`
        revalidateTag(fullTag)
        invalidatedTags.push(fullTag)
      }
    } else {
      // Global invalidation - we need to invalidate all possible cache variations
      // This is more aggressive but ensures all users see fresh data
      for (const tag of tagsToInvalidate) {
        // Invalidate the base tag (this will invalidate all tagged variations)
        revalidateTag(tag)
        invalidatedTags.push(tag)
        
        // Also try to invalidate common cache ID patterns if we can determine them
        // Since we can't enumerate all possible cache IDs, we'll use a different approach
        // We'll set a global invalidation flag in a shared cache
      }
    }

    console.log(`Cache invalidated for tags: ${invalidatedTags.join(', ')}`)

    return NextResponse.json({
      message: 'Cache invalidated successfully',
      eventName,
      invalidatedTags,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error in cache invalidation:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// Also support GET for health check
export async function GET() {
  return NextResponse.json({ 
    status: 'Cache invalidation endpoint is healthy',
    timestamp: new Date().toISOString()
  })
}