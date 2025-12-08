"use client"

import { Text } from "@medusajs/ui"
import PaymentContainer from "@modules/checkout/components/payment-container"
import RazorpayButton from "@modules/checkout/components/razorpay-button"
import { paymentInfoMap } from "@lib/constants"

type RazorpayContainerProps = {
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  disabled?: boolean
  cart: any
  onPaymentComplete: (paymentData: any) => void
  onPaymentError: (error: string) => void
}

const RazorpayContainer: React.FC<RazorpayContainerProps> = ({
  paymentProviderId,
  selectedPaymentOptionId,
  disabled = false,
  cart,
  onPaymentComplete,
  onPaymentError,
}) => {
  return (
    <PaymentContainer
      paymentProviderId={paymentProviderId}
      selectedPaymentOptionId={selectedPaymentOptionId}
      paymentInfoMap={paymentInfoMap}
      disabled={disabled}
    >
      {selectedPaymentOptionId === paymentProviderId && (
        <div className="my-4 transition-all duration-150 ease-in-out">
          <Text className="txt-medium-plus text-ui-fg-base mb-1">
            Pay securely with Razorpay:
          </Text>
          <Text className="txt-small text-ui-fg-subtle mb-4">
            You will be redirected to Razorpay to complete your payment.
          </Text>
          <RazorpayButton
            cart={cart}
            onPaymentComplete={onPaymentComplete}
            onPaymentError={onPaymentError}
            disabled={disabled}
          />
        </div>
      )}
    </PaymentContainer>
  )
}

export default RazorpayContainer