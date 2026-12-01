import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "הצהרת נגישות | שרית אלקיים",
  description: "הצהרת נגישות לאתר הקליניקה בהתאם לתקן הישראלי SI 5568 ול-WCAG 2.1 ברמת AA.",
};

const linkClass =
  "text-burgundy-700 underline focus-visible:ring-2 focus-visible:ring-rose-400 rounded";

export default function AccessibilityStatementPage() {
  return (
    <Container className="py-10 md:py-14" dir="rtl" lang="he">
      <article className="max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-charcoal-800 mb-6">הצהרת נגישות</h1>
        <p className="text-base leading-relaxed mb-8">
          שרית אלקיים — קליניקה לטיפולי עור ואסתטיקה מתקדמת מחויבת להנגיש את האתר לכלל הציבור, בהתאם לתקנות
          שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג-2013, ולתקן הישראלי SI 5568
          המבוסס על WCAG 2.1 ברמת AA.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-charcoal-800 mt-8 mb-3">התאמות שבוצעו באתר</h2>
        <ul className="list-disc list-inside space-y-2 mb-6 text-base">
          <li>אזורי כותרת, ניווט, תוכן ראשי ותחתית; קישור דילוג לתוכן במקלדת.</li>
          <li>עברית (RTL) עם בידוד LTR לטלפון, דוא״ל ושעות.</li>
          <li>ניווט מקלדת, מיקוד גלוי, alt לתמונות, ניגודיות AA ותפריט נגישות צף.</li>
          <li>טפסים עם תוויות מקושרות; הגדלת טקסט, ניגודיות גבוהה והדגשת קישורים.</li>
        </ul>
        <h2 className="font-heading text-2xl font-semibold text-charcoal-800 mt-8 mb-3">דיווח על בעיית נגישות</h2>
        <p className="mb-4">נשמח לסייע בנושא נגישות. פרטי הקשר:</p>
        <address className="not-italic space-y-2 mb-6 text-base">
          <p><strong>שרית אלקיים — קליניקה לטיפולי עור ואסתטיקה מתקדמת</strong></p>
          <p>טופז 4, באר יעקב</p>
          <p>
            שעות: ראשון–חמישי <span dir="ltr">9:30–20:30</span>, שישי עד <span dir="ltr">14:00</span>
          </p>
          <p>
            וואטסאפ / טלפון:{" "}
            <a href="https://wa.me/972505115552" className={linkClass}>
              <span dir="ltr">050-511-5552</span>
            </a>
          </p>
          <p>
            דוא״ל:{" "}
            <a href="mailto:sarit.davidov@gmail.com" className={linkClass}>
              <span dir="ltr">sarit.davidov@gmail.com</span>
            </a>
          </p>
        </address>
        <p>
          או באמצעות{" "}
          <Link href="/contact" className={`${linkClass} font-medium`}>
            טופס יצירת הקשר
          </Link>
          .
        </p>
        <h2 className="font-heading text-2xl font-semibold text-charcoal-800 mt-8 mb-3">עדכון ההצהרה</h2>
        <p className="text-sm text-charcoal-600">עודכנה בדצמבר 2026. אנו ממשיכים לשפר את נגישות האתר.</p>
      </article>
    </Container>
  );
}