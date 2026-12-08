"use client";

import Image from "next/image";

import { Card } from "@/components/ui/Card";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/lib/i18n";
import { BRANDS } from "@/lib/brands";

export function ProductsPreview() {
  const { t, locale } = useTranslation();
  const isHe = locale === "he";

  return (
    <Section title={t.productsTitle} subtitle={t.productsSubtitle} bg="cream">
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 list-none p-0 m-0">
        {BRANDS.map((brand) => {
          const name = isHe ? brand.nameHe : brand.nameEn;
          const line = isHe ? brand.lineHe : brand.lineEn;
          const alt = isHe ? `לוגו ${name}` : `${name} logo`;
          return (
            <li key={brand.id} className="flex">
              <Card className="bg-white overflow-hidden flex flex-col h-full w-full">
                <div className="flex items-center justify-center h-24 px-6 pt-6">
                  <Image
                    src={brand.logo}
                    alt={alt}
                    width={brand.logoWidth}
                    height={brand.logoHeight}
                    loading="lazy"
                    className="h-full w-auto max-w-full object-contain"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 text-center">
                  <h3 className="font-heading text-lg md:text-xl font-semibold text-[#4A0D1E] mb-2">
                    {name}
                  </h3>
                  <p className="font-body text-sm text-[#7B3D45] leading-relaxed">
                    {line}
                  </p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>

      <div className="text-center mt-10">
        <Button variant="secondary" size="md" href="/shop">
          {t.productsViewAll}
        </Button>
      </div>
    </Section>
  );
}

export default ProductsPreview;
