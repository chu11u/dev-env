export interface PostExtraCta {
  label: string;
  href: string;
  external?: boolean;
}

const EXTRA_CTAS: Record<string, PostExtraCta> = {
  "retinol-after-60": {
    label: "לתיאום אבחון אישי",
    href: "https://wa.me/972505115552",
    external: true,
  },
};

export function getExtraPostCta(slug: string): PostExtraCta | undefined {
  return EXTRA_CTAS[slug];
}