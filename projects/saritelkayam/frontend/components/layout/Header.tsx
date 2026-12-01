"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslation, type Translations } from "@/lib/i18n";
import { Logo } from "@/components/layout/Logo";

type NavLabelKey = keyof Pick<
  Translations,
  | "navHome"
  | "navServices"
  | "navTestimonials"
  | "navBlog"
  | "navShop"
  | "navBook"
  | "navContact"
>;

const navLinks: { labelKey: NavLabelKey; href: string; bookCta?: boolean }[] = [
  { labelKey: "navHome", href: "/" },
  { labelKey: "navServices", href: "/services" },
  { labelKey: "navTestimonials", href: "/testimonials" },
  { labelKey: "navBlog", href: "/blog" },
  { labelKey: "navShop", href: "/shop" },
  { labelKey: "navBook", href: "/book", bookCta: true },
  { labelKey: "navContact", href: "/contact" },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroPortraitInView, setHeroPortraitInView] = useState(false);
  const pathname = usePathname();
  const { t, locale, setLocale, isRtl } = useTranslation();
  const hideHeaderLogo = pathname === "/" && heroPortraitInView;

  useEffect(() => {
    if (pathname !== "/") return;
    const el = document.getElementById("hero-portrait");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroPortraitInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [mobileMenuOpen]);

  const linkClass = (book?: boolean) =>
    book
      ? "font-body text-sm font-semibold bg-[#4A0D1E] text-[#F8F4F0] hover:bg-[#7B3D45] px-4 py-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-[#7B3D45] focus-visible:ring-offset-2"
      : "font-body text-sm text-[#4A0D1E] hover:text-[#7B3D45] transition-colors p-3 focus-visible:ring-2 focus-visible:ring-[#7B3D45] focus-visible:ring-offset-2 rounded-md";

  return (
    <header className="sticky top-0 z-50 bg-[#F8F4F0]/95 backdrop-blur-md border-b border-[#E9DDD7]" role="banner">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label={isRtl ? "ניווט ראשי" : "Main navigation"}>
        <div className="flex items-center justify-between h-16">
          <div className={`transition-opacity duration-300 ${hideHeaderLogo ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
            <Logo className="hover:opacity-80 transition-opacity" ariaHidden={hideHeaderLogo} tabIndex={hideHeaderLogo ? -1 : undefined} />
          </div>
          <ul className="hidden md:flex items-center gap-8" role="menubar">
            {navLinks.map((link) => (
              <li key={link.href} role="menuitem">
                <a
                  href={link.href}
                  className={linkClass(link.bookCta)}
                  {...(link.bookCta ? { "data-umami-event": "book-click" } : {})}
                >
                  {t[link.labelKey]}
                </a>
              </li>
            ))}
            <li role="menuitem">
              <button
                type="button"
                onClick={() => setLocale(locale === "he" ? "en" : "he")}
                className="font-body text-sm text-[#4A0D1E] hover:text-[#7B3D45] p-3 border border-[#E9DDD7] rounded-full px-3 py-1 focus-visible:ring-2 focus-visible:ring-[#7B3D45] focus-visible:ring-offset-2"
                aria-label={locale === "he" ? "English — החלף לאנגלית" : "עברית — Switch to Hebrew"}
              >
                {locale === "he" ? "English" : "עברית"}
              </button>
            </li>
          </ul>
          <button
            type="button"
            className="md:hidden p-3 text-[#4A0D1E] min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#7B3D45] rounded-md"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
          >
            {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div id="mobile-nav" className="md:hidden border-t border-[#E9DDD7]" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
              <ul className="flex flex-col gap-1 pt-3 pb-4">
                {navLinks.map((link) => (
                  <li key={link.href} role="menuitem">
                    <a
                      href={link.href}
                      className={`block min-h-[44px] flex items-center px-4 ${linkClass(link.bookCta)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      {...(link.bookCta ? { "data-umami-event": "book-click" } : {})}
                    >
                      {t[link.labelKey]}
                    </a>
                  </li>
                ))}
                <li role="menuitem">
                  <button type="button" onClick={() => setLocale(locale === "he" ? "en" : "he")} className="block py-3 px-4 font-body text-sm text-[#4A0D1E] min-h-[44px]" aria-label={locale === "he" ? "English — החלף לאנגלית" : "עברית — Switch to Hebrew"}>
                    {locale === "he" ? "English" : "עברית"}
                  </button>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

export default Header;