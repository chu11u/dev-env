import Image from "next/image"
import React from "react"
import { GALLERY_CATEGORIES } from "../../lib/gallery"

interface BeforeAfterCardProps {
  title: string
  images: ReadonlyArray<{
    readonly src: string
    readonly width: number
    readonly height: number
    readonly alt: string
  }>
}

const BeforeAfterCard: React.FC<BeforeAfterCardProps> = ({ title, images }) => {
  return (
    <article className="bg-[#F8F4F0] border border-[#E9DDD7] rounded-lg overflow-hidden">
      <h3 className="text-[#4A0D1E] font-bold p-4 text-center">{title}</h3>
      <div className="grid grid-cols-1 gap-4 p-4">
        {images.map((image, index) => (
          <Image
            key={`${title}-${index}`}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            className="w-full h-auto rounded"
            loading="lazy"
          />
        ))}
      </div>
    </article>
  )
}

interface BeforeAfterSectionProps {
  className?: string
}

export function BeforeAfterSection({ className = "" }: BeforeAfterSectionProps) {
  return (
    <section
      className={`py-12 ${className}`}
      aria-labelledby="before-after-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="before-after-heading"
          className="text-[#4A0D1E] text-3xl font-bold text-center mb-4"
        >
          לפני ואחרי
        </h2>
        <p className="text-[#7B3D45] text-center mb-8">
          תוצאות מהקליניקה, בפרסום באישור המטופלות. התוצאות משתנות מאדם לאדם.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_CATEGORIES.map((category) => (
            <BeforeAfterCard
              key={category.title}
              title={category.title}
              images={category.images}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default BeforeAfterSection
