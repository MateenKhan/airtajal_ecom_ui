import { BreadcrumbProvider } from "@lib/context/breadcrumb-context"
import { redirect } from "next/navigation"

interface CountryLayoutProps {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}

export default async function CountryLayout({ children, params }: CountryLayoutProps) {
  const { countryCode } = await params
  
  // Only allow India region - redirect all other regions to India
  if (countryCode !== 'in') {
    redirect('/in')
  }

  return (
    <BreadcrumbProvider>
      {children}
    </BreadcrumbProvider>
  )
}