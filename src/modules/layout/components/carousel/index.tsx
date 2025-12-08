"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"

type Slide = {
  src: string
  alt?: string
  productId?: string
  productHandle?: string
  productTitle?: string
}

type Props = {
  images: Slide[]
  height?: number
  autoplay?: boolean
  interval?: number
  showProductInfo?: boolean
}

export default function Carousel({
  images,
  height = 420,
  autoplay = true,
  interval = 5000,
  showProductInfo = true,
}: Props) {
  const [index, setIndex] = useState(0)
  const length = images.length
  const timerRef = useRef<number | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!autoplay || length <= 1) return
    clearTimer()
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % length)
    }, interval)
    return clearTimer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, interval, length])

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const goPrev = () => {
    clearTimer()
    setIndex((i) => (i - 1 + length) % length)
  }

  const goNext = () => {
    clearTimer()
    setIndex((i) => (i + 1) % length)
  }

  const goTo = (i: number) => {
    clearTimer()
    setIndex(i)
  }

  if (!images || images.length === 0) return null

  return (
    <div className="w-full bg-ui-surface">
      <div
        ref={containerRef}
        className="relative overflow-hidden w-full h-[280px] sm:h-[360px] lg:h-[420px] bg-gray-100"
      >
        <div
          className="flex h-full transition-transform duration-700"
          style={{
            width: `${images.length * 100}%`,
            transform: `translateX(-${index * (100 / images.length)}%)`,
          }}
        >
          {images.map((img, i) => {
            const slideContent = (
              <div className="relative w-full h-full bg-gray-50">
                <img
                  src={img.src}
                  alt={img.alt ?? `slide-${i}`}
                  className="object-contain w-full h-full"
                  draggable={false}
                />
                
                {/* Product Info Overlay */}
                {showProductInfo && img.productTitle && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                    <div className="text-white">
                      <h3 className="text-xl font-semibold mb-2">{img.productTitle}</h3>
                      {img.productHandle && (
                        <div className="text-sm opacity-90">
                          Click to view product →
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )

            return (
              <div
                key={i}
                className="flex-shrink-0 w-full h-full flex items-center justify-center"
                style={{ width: `${100 / images.length}%` }}
              >
                {img.productHandle ? (
                  <Link 
                    href={`/products/${img.productHandle}`}
                    className="block w-full h-full cursor-pointer hover:opacity-95 transition-opacity"
                  >
                    {slideContent}
                  </Link>
                ) : (
                  slideContent
                )}
              </div>
            )
          })}
        </div>

        {/* Controls - Flipkart Style Large Buttons */}
        {images.length > 1 && (
          <>
            {/* Previous Button - Flipkart Style */}
            <button
              aria-label="Previous slide"
              onClick={goPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-12 h-12 flex items-center justify-center rounded-full bg-white/90 text-gray-700 hover:bg-white hover:shadow-lg transition-all duration-200 border border-gray-200 shadow-md"
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M15 19l-7-7 7-7" 
                />
              </svg>
            </button>

            {/* Next Button - Flipkart Style */}
            <button
              aria-label="Next slide"
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-12 h-12 flex items-center justify-center rounded-full bg-white/90 text-gray-700 hover:bg-white hover:shadow-lg transition-all duration-200 border border-gray-200 shadow-md"
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M9 5l7 7-7 7" 
                />
              </svg>
            </button>

            {/* Indicators - Flipkart Style */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3">
              {images.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={`w-3 h-3 rounded-full transition-all duration-200 ${
                    i === index 
                      ? "bg-white shadow-lg scale-110" 
                      : "bg-white/60 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
