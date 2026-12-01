export const WHATSAPP_NUMBER = "972505115552";

export type ClinicTreatment = {
  title: string;
  description: string;
};

export const CLINIC_TREATMENTS: ClinicTreatment[] = [
  {
    title: "פלזמה ליפטינג (הסרת וצמצום קמטים)",
    description:
      "טיפול בעט פלזמה באזורי קמטים בפנים, בהתאמה אישית אחרי אבחון.",
  },
  {
    title: "טיפולי קילוף וחידוש",
    description: "קילוף מבוקר לחידוש המרקם והגוון, בהתאמה לסוג העור.",
  },
  {
    title: "טיפולי אולטרסאונד להמסת שומן",
    description:
      "טיפול באולטרסאונד לאזורים עם הצטברות שומן מקומית, אחרי אבחון אישי.",
  },
  {
    title: "הסרת צלקת קלואידית",
    description: "טיפול בצלקת קלואידית, בהתאמה למצב הצלקת ולאזור בגוף.",
  },
  {
    title: "הסרת סרחי עור",
    description: "הסרת סרחי עור באזורים שונים בגוף, אחרי אבחון קצר בקליניקה.",
  },
  {
    title: "הסרת קסנטלזמה",
    description: "הסרת קסנטלזמה (משקעי שומן בעפעפיים) אחרי אבחון אישי.",
  },
  {
    title: "טיפול לצלקות פוסט אקנה",
    description: "טיפול בצלקות שנשארו אחרי אקנה, בהתאמה לסוג הצלקת ולעור.",
  },
];

export function getTreatmentWhatsAppHref(title: string): string {
  const text = `היי שרית, אשמח לתאם אבחון אישי לטיפול: ${title}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}