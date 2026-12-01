"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/layout/Section";
import { Badge } from "@/components/ui/Badge";
import { Star } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { fetchTestimonials, adaptTestimonial } from "@/lib/api";

interface TestimonialItem {
  id: string;
  name: string;
  service: string;
  rating: number;
  text: string;
  avatar: string | null;
}

const fallbackItems: Pick<
  TestimonialItem,
  "id" | "name" | "service" | "rating" | "text"
>[] = [
  {
    id: "1",
    name: "רחל מ'",
    service: "פלזמה ליפטינג",
    rating: 5,
    text: "שרית מקצועית, קשובה ומדויקת. הרגשתי בידיים הכי טובות מהרגע הראשון והעור שלי נראה רענן וחיוני יותר.",
  },
  {
    id: "2",
    name: "דנה כ'",
    service: "אבחון עור ותהליך חידוש",
    rating: 5,
    text: "אבחון העור פתח לי את העיניים — לראשונה הבנתי מה העור שלי באמת צריך וקיבלתי תוכנית אישית מסודרת.",
  },
  {
    id: "3",
    name: "שירה ת'",
    service: "טיפול לצלקות פוסט אקנה",
    rating: 5,
    text: "ליווי אישי, יחס חם ותהליך מסודר לאורך כל הדרך. מרגישים את הידע והניסיון של שרית בכל מפגש.",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`דירוג ${count} מתוך 5 כוכבים`} role="img">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={14}
          aria-hidden="true"
          className={
            i < count ? "fill-[#8A6A3C] text-[#8A6A3C]" : "text-[#E9DDD7]"
          }
        />
      ))}
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

export function TestimonialsSection() {
  const { t, locale } = useTranslation();
  const [items, setItems] = useState<TestimonialItem[]>(
    fallbackItems.map((item) => ({ ...item, avatar: null })),
  );

  useEffect(() => {
    fetchTestimonials(true)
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

  return (
    <Section
      title={t.testimonialsTitle}
      subtitle={t.testimonialsSubtitle}
      bg="cream"
      className="[&>h2]:text-[#4A0D1E] [&>p]:text-[#7B3D45]"
    >
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15, delayChildren: 0.1 },
          },
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        {items.map((item) => (
          <motion.div key={item.id} variants={cardVariants}>
            <Card className="p-6 md:p-8 flex flex-col h-full border-[#E9DDD7]">
              {/* Avatar + name */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-rose-200 flex items-center justify-center text-rose-700 font-heading font-semibold text-lg shrink-0">
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    item.name.charAt(0)
                  )}
                </div>
                <div>
                  <p className="font-body font-medium text-[#7B3D45]">
                    {item.name}
                  </p>
                  <Badge variant="default">{item.service}</Badge>
                </div>
              </div>

              <StarRating count={item.rating} />

              <p className="font-body text-sm text-[#7B3D45] leading-relaxed mt-4 flex-1 italic">
                "{item.text}"
              </p>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}

export default TestimonialsSection;
