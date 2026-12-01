import React from "react"

interface BeforeAfterCardProps {
  title: string
}

const BeforeAfterCard: React.FC<BeforeAfterCardProps> = ({ title }) => {
  return (
    <article className="bg-[#F8F4F0] border border-[#E9DDD7] rounded-lg overflow-hidden">
      <h3 className="text-[#4A0D1E] font-bold p-4 text-center">{title}</h3>
      <div className="grid grid-cols-2 gap-4 p-4">
        <div
          className="border-2 border-dashed border-[#B28B65] bg-[#F8F4F0] rounded-lg flex items-center justify-center min-h-[120px]"
          aria-label={`לפני - ${title}`}
        >
          <span className="text-[#7B3D45] font-medium text-sm">
            לפני
            <br />
            מקום שמור
          </span>
        </div>
        <div
          className="border-2 border-dashed border-[#B28B65] bg-[#F8F4F0] rounded-lg flex items-center justify-center min-h-[120px]"
          aria-label={`אחרי - ${title}`}
        >
          <span className="text-[#7B3D45] font-medium text-sm">
            אחרי
            <br />
            מקום שמור
          </span>
        </div>
      </div>
    </article>
  )
}

interface BeforeAfterSectionProps {
  className?: string
}

export function BeforeAfterSection({ className = "" }: BeforeAfterSectionProps) {
  const categories: string[] = [
    "סרחי עור ושומות",
    "צלקת קלואידית",
    "עודפי עור בעפעף ללא ניתוח",
    "קסנטלזמה",
    "צלקות פוסט אקנה",
    "ידיים",
  ]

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
          התמונות יעלו לאחר אישור הלקוחות
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <BeforeAfterCard key={category} title={category} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default BeforeAfterSection
