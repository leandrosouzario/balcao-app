'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ListingImage } from '@/components/listings/ListingImage'

type ImageCarouselProps = {
  images: string[]
  alt: string
}

export function ImageCarousel({ images, alt }: ImageCarouselProps) {
  const slides = images.length > 0 ? images : [null]
  const [index, setIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const scrollToIndex = useCallback(
    (next: number) => {
      const container = containerRef.current
      const normalized = (next + slides.length) % slides.length
      setIndex(normalized)

      if (container) {
        container.scrollTo({
          left: normalized * container.clientWidth,
          behavior: 'smooth',
        })
      }
    },
    [slides.length]
  )

  useEffect(() => {
    setIndex(0)
    containerRef.current?.scrollTo({ left: 0 })
  }, [images])

  if (slides.length === 1) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-surface-border">
        <ListingImage
          src={slides[0]}
          alt={alt}
          className="h-full w-full"
          priority
        />
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          const target = event.currentTarget
          const width = target.clientWidth
          if (width <= 0) return
          const nextIndex = Math.round(target.scrollLeft / width)
          if (nextIndex !== index) setIndex(nextIndex)
        }}
      >
        {slides.map((src, slideIndex) => (
          <div
            key={`${src ?? 'empty'}-${slideIndex}`}
            className="aspect-[4/3] w-full shrink-0 snap-center overflow-hidden rounded-2xl bg-surface-raised ring-1 ring-surface-border"
          >
            <ListingImage
              src={src}
              alt={`${alt} — foto ${slideIndex + 1}`}
              className="h-full w-full"
              priority={slideIndex === 0}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollToIndex(index - 1)}
        className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm sm:block"
        aria-label="Foto anterior"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scrollToIndex(index + 1)}
        className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm sm:block"
        aria-label="Próxima foto"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="mt-3 flex justify-center gap-1.5">
        {slides.map((_, dotIndex) => (
          <button
            key={dotIndex}
            type="button"
            onClick={() => scrollToIndex(dotIndex)}
            className={`h-1.5 rounded-full transition-all ${
              dotIndex === index ? 'w-5 bg-accent' : 'w-1.5 bg-zinc-600'
            }`}
            aria-label={`Ir para foto ${dotIndex + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
