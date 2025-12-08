import { retrieveOrder } from "@lib/data/orders"
import OrderDetailsTemplate from "@modules/order/templates/order-details-template"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const order = await retrieveOrder(id).catch(() => null)

  if (!order) {
    return {
      title: "Order not found",
      description: "The order you are looking for does not exist.",
    }
  }

  return {
    title: `Order #${order.display_id}`,
    description: `View details for order #${order.display_id}`,
  }
}

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params
  const order = await retrieveOrder(id).catch(() => null)

  if (!order) {
    notFound()
  }

  return <OrderDetailsTemplate order={order} />
}
