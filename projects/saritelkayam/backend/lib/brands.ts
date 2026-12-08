export interface PublicBrandProduct {
	id: string;
	nameEn: string;
	nameHe: string;
	category: string;
	descriptionEn: string;
	descriptionHe: string;
	size: string;
	image: string;
	badge: string | null;
	rating: number;
	featured: boolean;
	sortOrder: number;
	createdAt: string;
	updatedAt: string;
}

const TIMESTAMP = "2026-12-08T00:00:00.000Z";

export const PUBLIC_BRAND_PRODUCTS: PublicBrandProduct[] = [
	{
		id: "kb-pure",
		nameEn: "K.b pure",
		nameHe: "K.b pure",
		category: "Brands",
		descriptionEn: "Israeli dermo-cosmetic skincare brand.",
		descriptionHe: "מותג דרמו־קוסמטיקה ישראלי לטיפוח העור.",
		size: "",
		image: "/brand/v3/products/kb-pure.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 1,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
	{
		id: "2080",
		nameEn: "20/80",
		nameHe: "20/80",
		category: "Brands",
		descriptionEn:
			"Israeli skincare brand that combines clinic treatment with a home routine.",
		descriptionHe:
			"מותג קוסמטיקה ישראלי שמשלב טיפול בקליניקה עם שגרת טיפוח ביתית.",
		size: "",
		image: "/brand/v3/products/2080.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 2,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
	{
		id: "arkana",
		nameEn: "Arkana",
		nameHe: "Arkana",
		category: "Brands",
		descriptionEn:
			"Professional cosmetics brand with a neurocosmetics approach.",
		descriptionHe: "מותג קוסמטיקה מקצועי בגישת נוירוקוסמטיקה.",
		size: "",
		image: "/brand/v3/products/arkana.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 3,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
	{
		id: "miriam-zaretzki",
		nameEn: "Miriam Zaretzki",
		nameHe: "מרים זרצקי",
		category: "Brands",
		descriptionEn:
			"A house for advanced cosmetics – products and technologies for the professional clinic.",
		descriptionHe:
			"בית לקוסמטיקה מתקדמת – תכשירים וטכנולוגיות לקליניקה מקצועית.",
		size: "",
		image: "/brand/v3/products/miriam-zaretzki.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 4,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
	{
		id: "high-life-glamour",
		nameEn: "High Life Glamour",
		nameHe: "High Life Glamour",
		category: "Brands",
		descriptionEn:
			"Clinical cosmetics for professional clinic work, developed by Miri Dom.",
		descriptionHe:
			"קוסמטיקה קלינית לעבודה מקצועית בקליניקה, בפיתוח מירי דום.",
		size: "",
		image: "/brand/v3/products/high-life-glamour.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 5,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
	{
		id: "hava-zingboim",
		nameEn: "Hava Zingboim",
		nameHe: "חוה זינגבוים",
		category: "Brands",
		descriptionEn:
			"Israeli professional cosmetics brand with a clinical approach.",
		descriptionHe: "מותג קוסמטיקה מקצועית ישראלי בגישה קלינית.",
		size: "",
		image: "/brand/v3/products/hava-zingboim.png",
		badge: null,
		rating: 5,
		featured: true,
		sortOrder: 6,
		createdAt: TIMESTAMP,
		updatedAt: TIMESTAMP,
	},
];
