export interface Brand {
  id: string;
  nameHe: string;
  nameEn: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
  lineHe: string;
  lineEn: string;
}

export const BRANDS: readonly Brand[] = [
  {
    id: "kb-pure",
    nameHe: "K.b pure",
    nameEn: "K.b pure",
    logo: "/brand/v3/products/kb-pure.png",
    logoWidth: 640,
    logoHeight: 153,
    lineHe: "מותג דרמו־קוסמטיקה ישראלי לטיפוח העור.",
    lineEn: "Israeli dermo-cosmetic skincare brand.",
  },
  {
    id: "2080",
    nameHe: "20/80",
    nameEn: "20/80",
    logo: "/brand/v3/products/2080.png",
    logoWidth: 155,
    logoHeight: 260,
    lineHe: "מותג קוסמטיקה ישראלי שמשלב טיפול בקליניקה עם שגרת טיפוח ביתית.",
    lineEn:
      "Israeli skincare brand that combines clinic treatment with a home routine.",
  },
  {
    id: "arkana",
    nameHe: "Arkana",
    nameEn: "Arkana",
    logo: "/brand/v3/products/arkana.png",
    logoWidth: 436,
    logoHeight: 106,
    lineHe: "מותג קוסמטיקה מקצועי בגישת נוירוקוסמטיקה.",
    lineEn: "Professional cosmetics brand with a neurocosmetics approach.",
  },
  {
    id: "miriam-zaretzki",
    nameHe: "מרים זרצקי",
    nameEn: "Miriam Zaretzki",
    logo: "/brand/v3/products/miriam-zaretzki.png",
    logoWidth: 279,
    logoHeight: 260,
    lineHe: "בית לקוסמטיקה מתקדמת – תכשירים וטכנולוגיות לקליניקה מקצועית.",
    lineEn:
      "A house for advanced cosmetics – products and technologies for the professional clinic.",
  },
  {
    id: "high-life-glamour",
    nameHe: "High Life Glamour",
    nameEn: "High Life Glamour",
    logo: "/brand/v3/products/high-life-glamour.png",
    logoWidth: 344,
    logoHeight: 260,
    lineHe: "קוסמטיקה קלינית לעבודה מקצועית בקליניקה, בפיתוח מירי דום.",
    lineEn:
      "Clinical cosmetics for professional clinic work, developed by Miri Dom.",
  },
  {
    id: "hava-zingboim",
    nameHe: "חוה זינגבוים",
    nameEn: "Hava Zingboim",
    logo: "/brand/v3/products/hava-zingboim.png",
    logoWidth: 640,
    logoHeight: 64,
    lineHe: "מותג קוסמטיקה מקצועית ישראלי בגישה קלינית.",
    lineEn: "Israeli professional cosmetics brand with a clinical approach.",
  },
] as const;
