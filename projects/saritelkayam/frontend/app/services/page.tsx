import { FadeInSection } from "@/components/common/FadeInSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import {
  CLINIC_TREATMENTS,
  getTreatmentWhatsAppHref,
} from "@/lib/treatments";

const waLinkClass =
  "inline-flex items-center justify-center font-body font-medium text-sm px-3 py-1.5 rounded-lg border-2 border-[#B28B65] text-[#4A0D1E] hover:bg-[#4A0D1E] hover:text-white transition-colors duration-200 focus-visible:btn-focus";

export default function ServicesPage() {
  return (
    <>
      <FadeInSection>
        <section className="bg-[#F8F4F0] py-10 md:py-16">
          <Container>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-[#4A0D1E] text-center">
              הטיפולים בקליניקה
            </h1>
          </Container>
        </section>
      </FadeInSection>

      <section className="bg-white py-12 md:py-16">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CLINIC_TREATMENTS.map((item, index) => (
              <article
                key={item.title}
                className={`flex flex-col h-full rounded-2xl border border-[#E9DDD7] bg-[#F8F4F0] p-6 shadow-sm ring-1 ring-[#B28B65]/25${
                  CLINIC_TREATMENTS.length === 7 && index === 6
                    ? " lg:col-start-2"
                    : ""
                }`}
              >
                <h2 className="font-heading text-lg font-semibold text-[#4A0D1E] mb-2">
                  {item.title}
                </h2>
                <p className="font-body text-sm text-[#7B3D45] leading-relaxed mb-5 flex-1">
                  {item.description}
                </p>
                <a
                  href={getTreatmentWhatsAppHref(item.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={waLinkClass}
                  aria-label={`לתיאום אבחון אישי בוואטסאפ לטיפול: ${item.title}`}
                >
                  לתיאום אבחון אישי
                </a>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <FadeInSection>
        <section className="bg-[#F8F4F0] py-12 md:py-16">
          <Container>
            <div className="text-center">
              <Button
                variant="primary"
                size="lg"
                href="/book"
                data-umami-event="book-click"
              >
                תאמי תור
              </Button>
            </div>
          </Container>
        </section>
      </FadeInSection>
    </>
  );
}