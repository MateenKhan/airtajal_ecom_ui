"use client"

import { HttpTypes } from "@medusajs/types"
import { Container } from "@medusajs/ui"
import Image from "next/image"
import { normalizeImageUrl } from "@lib/util/normalize-image-url"
import { useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <div className="flex items-start relative">
        <div className="flex flex-col flex-1 small:mx-16">
          <Container className="relative aspect-[29/34] w-full overflow-hidden bg-ui-bg-subtle">
            <div className="absolute inset-0 flex items-center justify-center text-ui-fg-muted">
              No images available
            </div>
          </Container>
        </div>
      </div>
    )
  }

  const selectedImage = images[selectedImageIndex]

  return (
    <div className="flex items-start relative">
      <div className="flex small:flex-row flex-col flex-1 small:mx-16 gap-4">
        {/* Thumbnail Navigation */}
        <div className="flex small:flex-col flex-row small:w-20 w-full gap-2 small:max-h-[600px] overflow-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setSelectedImageIndex(index)}
              className={`relative aspect-square small:w-20 w-16 h-16 small:h-20 overflow-hidden bg-ui-bg-subtle rounded-lg border-2 transition-all duration-200 hover:border-ui-border-interactive ${
                selectedImageIndex === index
                  ? "border-ui-border-interactive shadow-md"
                  : "border-transparent"
              }`}
            >
              {!!image.url && (
                <Image
                  src={normalizeImageUrl(image.url) as string}
                  className="absolute inset-0 rounded-md"
                  alt={`Product thumbnail ${index + 1}`}
                  fill
                  sizes="80px"
                  style={{
                    objectFit: "cover",
                  }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Main Image Display */}
        <div className="flex-1">
          <Container className="relative aspect-[29/34] w-full overflow-hidden bg-ui-bg-subtle">
            {!!selectedImage?.url && (
              <Image
                src={normalizeImageUrl(selectedImage.url) as string}
                priority={selectedImageIndex <= 2}
                className="absolute inset-0 rounded-rounded transition-opacity duration-300"
                alt={`Product image ${selectedImageIndex + 1}`}
                fill
                sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
                style={{
                  objectFit: "cover",
                }}
              />
            )}
          </Container>
        </div>
      </div>
    </div>
  )
}

export default ImageGallery
