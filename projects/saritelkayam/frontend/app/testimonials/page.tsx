"use client";

import { useEffect, useState } from "react";
import { FadeInSection } from "@/components/common/FadeInSection";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/layout/Section";
import { Badge } from "@/components/ui/Badge";
import { SectionDivider } from "@/components/common/SectionDivider";
import { Button } from "@/components/ui/Button";
import { Star } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { fetchTestimonials, adaptTestimonial } from "@/lib/api";

interface TestimonialItem {
  id: string;
  name: string;
  service: string;
  rating: number;
  text: string;
  date: string;
}

const fallbackItems: TestimonialItem[] = [
  {
    id: "1",
    name: "רחל מ'",
    service: "פלזמה ליפטינג",
    rating: 5,
    date: "2026-05-10",
    text: "שרית מקצועית, קשובה ומדויקת. הרגשתי בידיים הכי טובות מהרגע הראשון והעור שלי נראה רענן וחיוני יותר.",
  },
  {
    id: "2",
    name: "דנה כ'",
    service: "אבחון עור ותהליך חידוש",
    rating: 5,
    date: "2026-05-05",
    text: "אבחון העור פתח לי את העיניים — לראשונה הבנתי מה העור שלי באמת צריך וקיבלתי תוכנית אישית מסודרת.",
  },
  {
    id: "3",
    name: "שירה ת'",
    service: "טיפול לצלקות פוסט אקנה",
    rating: 5,
    date: "2026-04-28",
    text: "ליווי אישי, יחס חם ותהליך מסודר לאורך כל הדרך. מרגישים את הידע והניסיון של שרית בכל מפגש.",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`דירוג ${count} מתוך 5 כוכבים`} role="img">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={16}
          aria-hidden="true"
          className={
            i < count ? "fill-[#8A6A3C] text-[#8A6A3C]" : "text-[#E9DDD7]"
          }
        />
      ))}
    </div>
  );
}

export default function TestimonialsPage() {
  const { t, locale } = useTranslation();
  const [items, setItems] = useState<TestimonialItem[]>(fallbackItems);
  const dateLocale = locale === "he" ? "he-IL" : "en-US";

  useEffect(() => {
    fetchTestimonials(false)
      .then((data) => {
        // Filter out testimonials mentioning makeup/איפור
        const filtered = data.filter(
          (api) =>
            !api.serviceHe?.toLowerCase().includes("איפור") &&
            !api.serviceEn?.toLowerCase().includes("makeup"),
        );
        setItems(filtered.map((api) => adaptTestimonial(api, locale)));
      })
      .catch(() => {
        /* keep fallback */
      });
  }, [locale]);

  const avgRating =
    items.length > 0
      ? (
          items.reduce((sum, item) => sum + item.rating, 0) / items.length
        ).toFixed(1)
      : "5.0";

  return (
    <>
      {/* Page header */}
      <FadeInSection>
        <section className="bg-[#F8F4F0] py-8 md:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="accent">{t.testimonialsBadge}</Badge>
              <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-[#4A0D1E] mt-4 mb-4">
                {t.testimonialsTitle}
              </h1>
              <SectionDivider className="mb-4" />
              <p className="font-body text-[#7B3D45]">
                {t.testimonialsSubtitlePage}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      aria-hidden="true"
                      className="fill-[#8A6A3C] text-[#8A6A3C]"
                    />
                  ))}
                </div>
                <span className="font-body text-sm text-[#7B3D45]">
                  {t.testimonialsAverageRating} {items.length}{" "}
                  {t.testimonialsReviews}
                </span>
              </div>
            </div>
          </div>
        </section>
      </FadeInSection>

      {/* Testimonials grid */}
      <FadeInSection>
        <Section bg="white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => (
              <Card key={item.id} className="p-6 md:p-8 flex flex-col h-full border-[#E9DDD7]">
                {/* Avatar + name */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-200 to-rose-400 flex items-center justify-center text-white font-heading font-semibold text-xl shrink-0">
                    {item.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-body font-semibold text-[#7B3D45]">
                      {item.name}
                    </p>
                    <Badge variant="default">{item.service}</Badge>
                  </div>
                </div>

                <div className="mb-3">
                  <StarRating count={item.rating} />
                </div>

                <p className="font-body text-sm text-[#7B3D45] leading-relaxed flex-1 italic">
                  "{item.text}"
                </p>

                <p className="font-body text-xs text-[#7B3D45] mt-4 pt-4 border-t border-[#E9DDD7]">
                  {new Date(item.date).toLocaleDateString(dateLocale, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </Card>
            ))}
          </div>
        </Section>
      </FadeInSection>

      {/* CTA */}
      <FadeInSection>
        <Section bg="cream">
          <div className="text-center">
            <p className="font-body text-base md:text-lg text-[#7B3D45] mb-6">
              {t.testimonialsReady}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="primary" size="lg" href="/book" data-umami-event="book-click">
                {t.testimonialsBookAppointment}
              </Button>
              <Button variant="outline" size="lg" href="/services">
                {t.testimonialsViewServices}
              </Button>
            </div>
          </div>
        </Section>
      </FadeInSection>
    </>
  );
}
