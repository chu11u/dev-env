"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslation } from "@/lib/i18n";

export function Logo({
  className = "",
  dark = false,
  width = 240,
  height = 60,
  showText = false,
  ariaHidden,
  tabIndex,
}: {
  className?: string;
  dark?: boolean;
  width?: number;
  height?: number;
  showText?: boolean;
  ariaHidden?: boolean;
  tabIndex?: number;
}) {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);
  const src = dark ? "/brand/v3/logo/logo-gold.png" : "/brand/v3/logo/logo-light.png";
  const linkClass = `flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B3D45] focus-visible:ring-offset-2 rounded-sm ${className}`;

  if (imgError) {
    return (
      <a href="/" className={linkClass} aria-label={`${t.siteNameFull} — דף הבית`} aria-hidden={ariaHidden} tabIndex={tabIndex}>
        {t.siteNameFull}
      </a>
    );
  }

  return (
    <a href="/" className={linkClass} aria-label={`${t.siteNameFull} — דף הבית`} aria-hidden={ariaHidden} tabIndex={tabIndex}>
      <Image src={src} alt="שרית אלקיים — לוגו הקליניקה" width={width} height={height} className="h-12 w-auto" priority onError={() => setImgError(true)} />
      {showText ? <span className="font-heading text-lg font-semibold text-[#4A0D1E]">{t.siteNameFull}</span> : null}
    </a>
  );
}