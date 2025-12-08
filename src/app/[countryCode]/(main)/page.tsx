import { Metadata } from "next"

import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import { listCollectionsExcludingCarousel } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { listCategories } from "@lib/data/categories"
import Carousel from "@modules/layout/components/carousel"
import { getCarouselImages } from "@lib/data/carousel"

import CategoriesSection from "@modules/home/components/categories-section"

export const metadata: Metadata = {
  title: "Medusa Next.js Starter Template",
  description:
    "A performant frontend ecommerce starter template with Next.js 15 and Medusa.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const { collections } = await listCollectionsExcludingCarousel({
    fields: "id, handle, title, *products",
  })

  // Fetch categories for the categories section
  const categories = await listCategories()

  if (!collections || !region) {
    return null
  }

  const carouselImages = await getCarouselImages()

  return (
    <>
      {/* Categories Section - Above Carousel */}
      {categories && categories.length > 0 && (
        <CategoriesSection 
          categories={categories} 
          region={region} 
          countryCode={countryCode} 
        />
      )}

      {/* Carousel with images from "carousel images" collection */}
      {carouselImages && carouselImages.length > 0 ? (
        <Carousel 
          images={carouselImages} 
          height={420} 
          autoplay 
          interval={6000}
          showProductInfo={true}
        />
      ) : (
        <div className="w-full h-[420px] bg-gray-100 flex items-center justify-center">
          <div className="text-center text-gray-600">
            <p className="text-lg mb-2">No carousel images found</p>
            <p className="text-sm">Create a collection named "carousel-images" and add products with images to display them here.</p>
          </div>
        </div>
      )}

      <Hero />
      <FeaturedProducts collections={collections} region={region} />
    </>
  )
}
