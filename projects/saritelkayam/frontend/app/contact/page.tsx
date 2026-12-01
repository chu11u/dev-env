"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/layout/Section";
import { SectionDivider } from "@/components/common/SectionDivider";
import { Badge } from "@/components/ui/Badge";
import { FadeInSection } from "@/components/common/FadeInSection";
import { MapPin, Mail, Phone, Instagram, Facebook } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { getPublicSettings } from "@/lib/admin-api";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { t, locale } = useTranslation();

  // Fetch settings for dynamic contact info
  const [email, setEmail] = useState("hello@saritelkayam.com");
  const [phone, setPhone] = useState("050-511-5552");
  const [address, setAddress] = useState("טופז 4, באר יעקב");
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
        setEmail(
          settingKey("email")?.valueHe ||
            settingKey("email")?.valueEn ||
            "hello@saritelkayam.com",
        );
        setPhone(
          settingKey("phone")?.valueHe ||
            settingKey("phone")?.valueEn ||
            "050-511-5552",
        );
        setAddress(
          settingKey("address")?.valueHe ||
            settingKey("address")?.valueEn ||
            "טופז 4, באר יעקב",
        );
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
        // Fall back to hardcoded defaults (already set above)
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      message: formData.get("message") as string,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.message || t.contactError || "שגיאה בשליחת ההודעה");
      }
    } catch (err) {
      setError(t.contactNetworkError || "שגיאת רשת, נסה שוב מאוחר יותר");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Page header */}
      <FadeInSection>
        <section className="bg-cream-100 py-8 md:py-16 lg:py-20">
          <Container>
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="accent">{t.contactBadge}</Badge>
              <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-charcoal-800 mt-4 mb-4">
                {t.contactTitle}
              </h1>
              <SectionDivider className="mb-4" />
              <p className="font-body text-charcoal-500">{t.contactSubtitle}</p>
            </div>
          </Container>
        </section>
      </FadeInSection>

      {/* Contact form + info */}
      <FadeInSection>
        <Section bg="white">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
            {/* Contact form */}
            <div>
              <h2 className="font-heading text-xl md:text-2xl font-semibold text-charcoal-800 mb-6">
                {t.contactSendTitle}
              </h2>

              {submitted ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 md:p-8 text-center">
                  <p className="font-heading text-lg md:text-xl text-emerald-600 mb-2">
                    {t.contactThankYou}
                  </p>
                  <p className="font-body text-sm text-charcoal-600">
                    {t.contactThankYouMsg}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setSubmitted(false)}
                  >
                    {t.contactSendAnother}
                  </Button>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6">
                      <p className="text-sm text-rose-600">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <Input
                      id="contact-name"
                      label={t.contactFullName}
                      name="name"
                      placeholder={t.contactFullNamePlaceholder}
                      required
                    />
                    <Input
                      id="contact-email"
                      label={t.contactEmail}
                      name="email"
                      type="email"
                      placeholder={t.contactEmailPlaceholder}
                      required
                    />
                    <Input
                      id="contact-phone"
                      label={t.contactPhone}
                      name="phone"
                      type="tel"
                      placeholder={t.contactPhonePlaceholder}
                    />
                    <Textarea
                      id="contact-message"
                      label={t.contactMessage}
                      name="message"
                      placeholder={t.contactMessagePlaceholder}
                      rows={5}
                      required
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full sm:w-auto"
                      disabled={loading}
                    >
                      {loading ? t.contactSending : t.contactSendMessage}
                    </Button>
                  </form>
                </>
              )}
            </div>

            {/* Contact info */}
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-xl md:text-2xl font-semibold text-charcoal-800 mb-6">
                  {t.contactStudioTitle}
                </h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E9DDD7] flex items-center justify-center shrink-0">
                      <MapPin size={20} className="text-[#4A0D1E]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-body font-medium text-charcoal-800">
                        {t.contactLocation}
                      </p>
                      <p className="font-body text-sm text-charcoal-500">
                        {address || t.contactLocationDetail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E9DDD7] flex items-center justify-center shrink-0">
                      <Mail size={20} className="text-[#4A0D1E]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-body font-medium text-charcoal-800">
                        {t.contactEmailLabel}
                      </p>
                      <a
                        href={`mailto:${email}`}
                        className="font-body text-sm text-[#4A0D1E] hover:underline"
                      >
                        <span dir="ltr">{email}</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E9DDD7] flex items-center justify-center shrink-0">
                      <Phone size={20} className="text-[#4A0D1E]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-body font-medium text-charcoal-800">
                        {t.contactPhoneLabel}
                      </p>
                      <a
                        href={`tel:${phone}`}
                        className="font-body text-sm text-[#4A0D1E] hover:underline"
                      >
                        <span dir="ltr">{phone}</span>
                      </a>
                    </div>
                  </div>

                  {/* WhatsApp link */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E9DDD7] flex items-center justify-center shrink-0">
                      <Phone size={20} className="text-[#4A0D1E]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-body font-medium text-charcoal-800">
                        {locale === "en" ? "WhatsApp" : "וואטסאפ"}
                      </p>
                      <a
                        href="https://wa.me/972505115552"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-sm text-[#4A0D1E] hover:underline"
                        aria-label="שליחת הודעת וואטסאפ לקליניקה 050-511-5552"
                      >
                        <span dir="ltr">050-511-5552</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <SectionDivider />

              <div>
                <h3 className="font-heading text-base md:text-lg font-semibold text-charcoal-800 mb-4">
                  {t.contactFollowUs}
                </h3>
                <div className="flex gap-4">
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-xl bg-[#E9DDD7] flex items-center justify-center text-[#4A0D1E] hover:bg-[#4A0D1E] hover:text-white transition-colors p-3"
                    aria-label="אינסטגרם של שרית אלקיים"
                  >
                    <Instagram size={20} aria-hidden="true" />
                  </a>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-xl bg-[#E9DDD7] flex items-center justify-center text-[#4A0D1E] hover:bg-[#4A0D1E] hover:text-white transition-colors p-3"
                    aria-label="פייסבוק של שרית אלקיים"
                  >
                    <Facebook size={20} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <SectionDivider />

              <div className="bg-cream-100 rounded-2xl p-6">
                <h3 className="font-heading text-base md:text-lg font-semibold text-charcoal-800 mb-2">
                  {t.contactHoursTitle}
                </h3>
                <dl className="font-body text-sm text-charcoal-600 space-y-1">
                  <div className="flex justify-between">
                    <dt>{t.contactSundayThursday}</dt>
                    <dd dir="ltr">9:30–20:30</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>{t.contactFriday}</dt>
                    <dd>עד <span dir="ltr">14:00</span></dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </Section>
      </FadeInSection>
    </>
  );
}
