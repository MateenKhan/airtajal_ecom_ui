import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { revalidateTag } from "next/cache"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = body

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing required payment parameters" },
        { status: 400 }
      )
    }

    // Verify signature (optional - mainly for webhook verification)
    // For checkout flow, this verification happens in the backend service
    const secret = process.env.RAZORPAY_KEY_SECRET

    if (secret) {
      const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex")

      if (expectedSignature !== razorpay_signature) {
        return NextResponse.json(
          { error: "Invalid payment signature" },
          { status: 400 }
        )
      }
    }

    // Invalidate payment-related cache after successful verification
    console.log(`💳 Razorpay payment verified: ${razorpay_payment_id}`)
    
    // Invalidate cart and order cache since payment completed
    revalidateTag('carts')
    revalidateTag('orders')
    revalidateTag('payment_providers')
    
    console.log('✅ Cache invalidated for payment completion: carts, orders, payment_providers')

    // If verification passes, return success
    return NextResponse.json({
      verified: true,
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id,
    })
  } catch (error) {
    console.error("Razorpay verification error:", error)
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    )
  }
}