"use client";

import Image from "next/image";
import { FadeInSection } from "@/components/common/FadeInSection";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/layout/Section";
import { Badge } from "@/components/ui/Badge";
import { SectionDivider } from "@/components/common/SectionDivider";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/lib/i18n";
import { BRANDS } from "@/lib/brands";

export default function ShopPage() {
  const { t, locale } = useTranslation();
  const isHe = locale === "he";

  return (
    <>
      {/* Page header */}
      <FadeInSection>
        <section className="bg-[#F8F4F0] py-8 md:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="accent">{t.shopBadge}</Badge>
              <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-[#4A0D1E] mt-4 mb-4">
                {t.shopTitle}
              </h1>
              <SectionDivider className="mb-4" />
              <p className="font-body text-[#7B3D45]">{t.shopSubtitle}</p>
            </div>
          </div>
        </section>
      </FadeInSection>

      {/* Brand grid */}
      <FadeInSection>
        <Section bg="cream">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 list-none p-0 m-0">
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
        </Section>
      </FadeInSection>

      {/* Bottom CTA */}
      <FadeInSection>
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="font-body text-lg text-[#7B3D45] mb-6">
              {t.shopConsultation}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                variant="primary"
                size="lg"
                href="https://wa.me/972505115552"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.shopRecommendations}
              </Button>
              <Button variant="outline" size="lg" href="/book">
                {t.shopBookTreatment}
              </Button>
            </div>
          </div>
        </section>
      </FadeInSection>
    </>
  );
}