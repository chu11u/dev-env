"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionDivider } from "@/components/common/SectionDivider";
import { useTranslation } from "@/lib/i18n";

interface CTASectionProps {
  title?: string;
  subtitle?: string;
  primaryText?: string;
  primaryHref?: string;
  secondaryText?: string;
  secondaryHref?: string;
}

export function CTASection({
  title,
  subtitle,
  primaryText,
  primaryHref = "/book",
  secondaryText,
  secondaryHref = "/contact",
}: CTASectionProps) {
  const { t, locale } = useTranslation();

  const displayTitle = title ?? t.ctaTitle;
  const displaySubtitle = subtitle ?? t.ctaSubtitle;
  const displayPrimary = primaryText ?? t.ctaPrimary;
  const displaySecondary = secondaryText ?? t.ctaSecondary;
  const bookUmami =
    primaryHref === "/book" ? { "data-umami-event": "book-click" as const } : {};

  return (
    <motion.section
      className="relative overflow-hidden bg-[#4A0D1E] py-8 md:py-24"
      aria-label={locale === "he" ? "קריאה לפעולה" : "Call to action"}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.12]"
        aria-hidden="true"
      >
        <Image
          src="/brand/v3/feather.png"
          alt=""
          width={420}
          height={420}
          className="max-h-[min(70vw,320px)] w-auto object-contain"
        />
      </div>

      <Container>
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h2 className="mb-4 font-heading text-2xl font-bold text-[#F8F4F0] md:text-3xl lg:text-4xl">
            {displayTitle}
          </h2>

          <SectionDivider className="mb-6 [&_svg]:text-[#B28B65]" />

          <p className="mb-8 font-body text-base leading-relaxed text-[#F8F4F0] md:text-lg">
            {displaySubtitle}
          </p>

          <motion.div
            className="flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: 0.15, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <Button
              variant="primary"
              size="lg"
              href={primaryHref}
              className="relative z-10 border-2 border-[#B28B65] !bg-[#F8F4F0] !text-[#4A0D1E] hover:!bg-[#FFFFFF] focus-visible:!bg-[#FFFFFF] focus-visible:!text-[#4A0D1E]"
              {...bookUmami}
            >
              {displayPrimary}
            </Button>
            <Button
              variant="outline"
              size="lg"
              href={secondaryHref}
              className="border-2 border-[#B28B65] bg-transparent text-[#F8F4F0] hover:bg-[#B28B65]/25 hover:text-[#FFFFFF] focus-visible:bg-[#B28B65]/25 focus-visible:text-[#FFFFFF]"
            >
              {displaySecondary}
            </Button>
          </motion.div>
        </div>
      </Container>
    </motion.section>
  );
}

export default CTASection;