"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useTranslation } from "@/lib/i18n";

const HERO_KICKER_HE =
  "קליניקה לטיפולי עור ואסתטיקה מתקדמת · באר יעקב";

/** Approved hero subtitle — no איפור / makeup wording (SI 5568 copy). */
const HERO_SUBTITLE_HE =
  "טיפולי עור מותאמים אישית וטיפולי יופי — כי את מגיעה להיראות ולהרגיש יוצא דופן";

interface HeroSectionProps {
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  ctaHref?: string;
}

export function HeroSection({
  headline,
  subheadline,
  ctaText,
  ctaHref = "/book",
}: HeroSectionProps) {
  const { t, isRtl } = useTranslation();

  const displayHeadline = headline ?? t.heroTitle;
  const displaySubheadline =
    subheadline ?? (isRtl ? HERO_SUBTITLE_HE : t.heroSubtitle);
  const displayCta = ctaText ?? t.heroCta;
  const kicker = isRtl ? HERO_KICKER_HE : t.heroBadge;

  return (
    <section
      className="relative bg-cream-100"
      aria-label={isRtl ? "ברוכים הבאים" : "Welcome"}
    >
      <Container>
        <div className="flex flex-col items-center py-8 md:py-16 lg:py-20 text-center">
          <div id="hero-portrait" className="w-full max-w-lg mx-auto mb-8 md:mb-10">
            <Image
              src="/brand/v3/hero-portrait.jpg"
              alt="שרית אלקיים בקליניקה לטיפולי עור ואסתטיקה מתקדמת בבאר יעקב"
              width={960}
              height={1200}
              priority
              sizes="(max-width: 768px) 100vw, 512px"
              className="w-full h-auto object-contain"
            />
          </div>

          <div className="max-w-2xl mx-auto w-full">
            <p className="font-body text-sm md:text-base text-[#7B3D45] tracking-wide mb-4">
              {kicker}
            </p>

            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-[#4A0D1E] leading-tight mb-6">
              {displayHeadline}
            </h1>

            <p className="font-body text-base md:text-lg text-[#7B3D45] leading-relaxed mb-8">
              {displaySubheadline}
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                variant="primary"
                size="lg"
                href={ctaHref}
                data-umami-event="book-click"
              >
                {displayCta}
              </Button>
              <Button variant="outline" size="lg" href="/services">
                {t.heroViewServices}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;