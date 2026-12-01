"use client";

import { useState, useEffect } from "react";
import { Instagram, Facebook } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { getPublicSettings } from "@/lib/admin-api";
import { Logo } from "@/components/layout/Logo";

export function Footer() {
  const { t, locale } = useTranslation();

  const [instagramUrl, setInstagramUrl] = useState(
    "https://instagram.com/sarit.elkayam",
  );
  const [facebookUrl, setFacebookUrl] = useState(
    "https://facebook.com/sarit.elkayam",
  );

  useEffect(() => {
    getPublicSettings()
      .then((settings) => {
        const settingKey = (key: string) => settings.find((x) => x.key === key);
        setInstagramUrl(
          settingKey("instagram")?.valueEn ||
            "https://instagram.com/sarit.elkayam",
        );
        setFacebookUrl(
          settingKey("facebook")?.valueEn ||
            "https://facebook.com/sarit.elkayam",
        );
      })
      .catch(() => {
        // Fall back to hardcoded defaults
      });
  }, []);

  return (
    <footer
      className="bg-[#4A0D1E] text-[#F8F4F0]"
      role="contentinfo"
      lang={locale}
      dir={locale === "he" ? "rtl" : "ltr"}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center gap-6">
          <Logo className="justify-start" dark />
          <p dir="ltr" lang="en" className="font-signature text-2xl text-[#B28B65]">
            Sarit Elkayam
          </p>
          <p className="text-sm text-[#F8F4F0]/95 text-center max-w-md">{t.tagline}</p>
          <address className="not-italic text-sm text-center text-[#F8F4F0]/95 space-y-1 border-y border-[#B28B65] py-3 w-full max-w-md">
            <p>טופז 4, באר יעקב</p>
            <p>
              א׳–ה׳ <span dir="ltr">9:30–20:30</span> · שישי עד{" "}
              <span dir="ltr">14:00</span>
            </p>
            <a
              href="https://wa.me/972505115552"
              className="inline-block hover:text-[#B28B65] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B28B65] rounded-sm"
              aria-label="וואטסאפ 050-511-5552 — שרית אלקיים"
            >
              <span dir="ltr">050-511-5552</span>
            </a>
          </address>
          <p className="text-sm">
            <a href="/accessibility" className="hover:text-[#B28B65] focus-visible:ring-2 focus-visible:ring-[#B28B65] rounded-sm">
              הצהרת נגישות
            </a>
          </p>
          <div
            className="flex items-center gap-6"
            role="group"
            aria-label={
              locale === "he" ? "קישורי מדיה חברתית" : "Social media links"
            }
          >
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F8F4F0] hover:text-[#B28B65] transition-colors focus-visible:ring-2 focus-visible:ring-[#B28B65] rounded-sm p-1"
              aria-label="אינסטגרם — שרית אלקיים"
            >
              <Instagram size={20} aria-hidden="true" />
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F8F4F0] hover:text-[#B28B65] transition-colors focus-visible:ring-2 focus-visible:ring-[#B28B65] rounded-sm p-1"
              aria-label="פייסבוק — שרית אלקיים"
            >
              <Facebook size={20} aria-hidden="true" />
            </a>
            <a href="https://wa.me/972505115552" target="_blank" rel="noopener noreferrer" className="text-[#F8F4F0] hover:text-[#B28B65] transition-colors focus-visible:ring-2 focus-visible:ring-[#B28B65] rounded-sm p-1 text-sm font-semibold" aria-label="WhatsApp — וואטסאפ שרית אלקיים"><span dir="ltr">WhatsApp</span></a>
          </div>
          <p className="text-xs text-[#F8F4F0]/80 pt-4 border-t border-[#B28B65] w-full text-center">
            {new Date().getFullYear()} {t.siteNameFull}. {t.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;