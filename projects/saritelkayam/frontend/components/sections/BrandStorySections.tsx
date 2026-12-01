import Image from "next/image";
import { Container } from "@/components/ui/Container";

export function ApproachSection() {
  return (
    <section
      className="py-16 md:py-24 bg-[#F8F4F0]"
      aria-labelledby="approach-heading"
    >
      <Container>
        <div className="max-w-3xl mx-auto text-center">
          <img
            src="/brand/v3/feather.png"
            alt=""
            aria-hidden="true"
            className="w-10 h-auto mx-auto mb-3 opacity-80"
          />

          <h2
            id="approach-heading"
            className="font-heading text-2xl md:text-3xl font-bold text-[#4A0D1E] mb-4"
          >
            הגישה שלי
          </h2>

          <p className="font-body text-base md:text-lg text-[#7B3D45] leading-relaxed mb-8 max-w-2xl mx-auto">
            אני מתייחסת לכל מטופלת כמערכת שלמה — לא רק למה שמופיע על פני השטח.
            יחד נבנה תכנית טיפול מדויקת, עדינה ויעילה שמתאימה לעור שלך, לשגרה ולמטרות
            שלך.
          </p>

          <Image
            src="/brand/v3/designs/approach.jpg"
            alt="העור הוא מערכת שלמה — הגישה הטיפולית של שרית אלקיים"
            width={1200}
            height={800}
            sizes="(max-width: 768px) 100vw, 768px"
            className="w-full h-auto object-contain mx-auto"
          />
        </div>
      </Container>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section
      className="py-16 md:py-24 bg-[#E9DDD7]/40"
      aria-labelledby="process-heading"
    >
      <Container>
        <div className="max-w-3xl mx-auto text-center">
          <h2
            id="process-heading"
            className="font-heading text-2xl md:text-3xl font-bold text-[#4A0D1E] mb-4"
          >
            איך נראה התהליך
          </h2>

          <p className="font-body text-base md:text-lg text-[#7B3D45] leading-relaxed mb-8 max-w-2xl mx-auto">
            בכל ביקור מתחילים בהקשבה ואבחון, ממשיכים בתכנון מסודר וממשיכים בתהליך
            עקבי שמלווה אותך לאורך זמן — בקצב שנוח ונכון לך.
          </p>

          <Image
            src="/brand/v3/designs/process.jpg"
            alt="ידע. אבחון. תהליך. — שלבי הטיפול בקליניקה של שרית אלקיים"
            width={1200}
            height={800}
            sizes="(max-width: 768px) 100vw, 768px"
            className="w-full h-auto object-contain mx-auto"
          />
        </div>
      </Container>
    </section>
  );
}