"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { Card } from "@/components/ui/Card";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Star } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import {
  fetchProducts,
  adaptProduct,
  getCategoryLabel,
  getBadgeLabel,
} from "@/lib/api";

interface ProductItem {
  id: string;
  name: string;
  category: string;
  description: string;
  size: string;
  image: string;
  badge: string | null;
  rating: number;
}

const fallbackProducts: ProductItem[] = [
  {
    id: "1",
    name: "ג'ל ניקוי עדין",
    category: "Cleansers",
    description:
      "ג'ל ניקוי מאוזן לניקוי יסודי ועדין של עור הפנים מבלי לפגוע במחסום הלחות הטבעי.",
    size: "150ml",
    image: "/assets/products/luxury-bottle.png",
    badge: "נמכר ביותר",
    rating: 5,
  },
  {
    id: "2",
    name: "סרום ויטמין C מבהיר",
    category: "Serums",
    description:
      "סרום ויטמין C מרוכז להענקת מראה אחיד, זוהר ותמיכה בחידוש העור.",
    size: "30ml",
    image: "/assets/products/serum-bottle.png",
    badge: "מומלץ בקליניקה",
    rating: 5,
  },
  {
    id: "3",
    name: "קרם הגנה מינרלי SPF 50",
    category: "Sun Protection",
    description:
      "הגנה יומיומית רחבת טווח מפני קרינת שמש במרקם קליל ונעים לשימוש יומיומי.",
    size: "50ml",
    image: "/assets/products/cream-jar.png",
    badge: null,
    rating: 5,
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

export function ProductsPreview() {
  const { t, locale } = useTranslation();
  const [products, setProducts] = useState<ProductItem[]>(fallbackProducts);

  useEffect(() => {
    fetchProducts(true)
      .then((data) =>
        setProducts(
          data.map((api) => ({
            ...adaptProduct(api, locale),
            badge: api.badge || null,
          })),
        ),
      )
      .catch(() => {
        /* keep fallback */
      });
  }, [locale]);

  return (
    <Section title={t.productsTitle} subtitle={t.productsSubtitle} bg="cream">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => {
          const displayBadge = getBadgeLabel(product.badge, locale);
          return (
            <div key={product.id}>
              <Card className="overflow-hidden flex flex-col h-full hover:-translate-y-1 transition-transform duration-200 ease-[0.4,0,0.2,1]">
                <div className="relative h-48 bg-[#E9DDD7]">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                  {displayBadge && (
                    <div className="absolute top-3 start-3">
                      <Badge variant="accent">{displayBadge}</Badge>
                    </div>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="neutral">
                      {getCategoryLabel(product.category, locale)}
                    </Badge>
                    <span className="text-xs text-[#7B3D45]">
                      <span dir="ltr">{product.size}</span>
                    </span>
                  </div>

                  <h3 className="font-heading text-lg md:text-xl font-semibold text-[#4A0D1E] mb-2">
                    {product.name}
                  </h3>

                  <p className="font-body text-sm text-[#7B3D45] leading-relaxed mb-6 flex-1">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#E9DDD7]">
                    <StarRating count={product.rating} />
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <div className="text-center mt-10">
        <Button variant="secondary" size="md" href="/shop">
          {t.productsViewAll}
        </Button>
      </div>
    </Section>
  );
}

export default ProductsPreview;
