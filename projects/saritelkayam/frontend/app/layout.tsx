import type { Metadata } from "next";
import { Assistant, Playfair_Display, Great_Vibes } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LocaleWrapper from "@/components/layout/LocaleProvider";
import Analytics from "@/components/common/Analytics";
import AccessibilityMenu from "@/components/common/AccessibilityMenu";
import "@/styles/globals.css";

const assistant = Assistant({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["hebrew", "latin"],
  variable: "--font-assistant",
  display: "swap",
});

const playfair = Playfair_Display({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

export const metadata: Metadata = {
  title: "שרית אלקיים | קוסמטיקאית מקצועית",
  description:
    "קליניקה לטיפולי עור ואסתטיקה מתקדמת בבאר יעקב — טיפולי פלזמה ליפטינג, קילוף וחידוש, צלקות פוסט אקנה וטיפולי עור מותאמים אישית.",
  openGraph: {
    title: "שרית אלקיים | קוסמטיקאית מקצועית",
    description:
      "קליניקה לטיפולי עור ואסתטיקה מתקדמת בבאר יעקב — טיפולי פלזמה ליפטינג, קילוף וחידוש, צלקות פוסט אקנה וטיפולי עור מותאמים אישית.",
    type: "website",
    locale: "he_IL",
  },
  twitter: {
    card: "summary",
    title: "שרית אלקיים | קוסמטיקאית מקצועית",
    description:
      "קליניקה לטיפולי עור ואסתטיקה מתקדמת בבאר יעקב — טיפולי פלזמה ליפטינג, קילוף וחידוש, צלקות פוסט אקנה וטיפולי עור מותאמים אישית.",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/brand/v3/feather-favicon.png",
    apple: "/brand/v3/feather-favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${assistant.variable} ${playfair.variable} ${greatVibes.variable}`}
    >
      <body className={`font-body bg-cream-50 text-charcoal-600 antialiased`}>
        <a href="#main-content" className="skip-to-content">
          דלגי לתוכן הראשי
        </a>
        <LocaleWrapper>
          <Header />
          <main
            id="main-content"
            tabIndex={-1}
            className="min-h-screen focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0D1E]"
            role="main"
          >
            {children}
          </main>
          <Footer />
          <AccessibilityMenu />
        </LocaleWrapper>
        <Analytics />
      </body>
    </html>
  );
}