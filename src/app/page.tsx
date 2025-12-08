import { redirect } from "next/navigation"

export default function RootPage() {
  // Immediately redirect to India region
  redirect('/in')
}