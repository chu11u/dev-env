// Seed script for Phase 8A — populate new CMS tables with existing hardcoded data
// Run: npx ts-node seed.ts (inside backend container)
import db from "./lib/db";

async function main() {
	console.log("Seeding CMS tables...");

	// ─── Testimonials ─────────────────────────────────────
	const testimonials = [];

	for (const t of testimonials) {
		await db.testimonial.create({ data: t });
	}
	console.log(`✅ Seeded ${testimonials.length} testimonials`);

	// ─── Products ──────────────────────────────────────────
	const products = [
		{
			nameEn: "Gentle Gel Cleanser",
			nameHe: "ג'ל ניקוי עדין",
			category: "Cleansers",
			descriptionEn: "A pH-balanced gel cleanser that removes impurities without stripping the skin's natural moisture barrier. Perfect for all skin types.",
			descriptionHe: "ג'ל ניקוי מאוזן pH שמסיר זיהום מבלי לפגוע במחסום הלחות הטבעי של העור. מושלם לכל סוגי העור.",
			price: "₪38",
			size: "150ml",
			image: "/assets/products/luxury-bottle.png",
			badge: "Best Seller",
			rating: 5,
			featured: true,
			sortOrder: 0,
		},
		{
			nameEn: "Vitamin C Brightening Serum",
			nameHe: "סרום ויטמין C מבהיר",
			category: "Serums",
			descriptionEn: "A potent 15% Vitamin C serum that brightens, evens skin tone, and boosts collagen production. Visible results in just 2 weeks.",
			descriptionHe: "סרום ויטמין C ריכוזי של 15% שמבהיר, מיישר גוון עור ומעודד ייצור קולגן. תוצאות נראות לעין כבר בתוך 2 שבועות.",
			price: "₪65",
			size: "30ml",
			image: "/assets/products/serum-bottle.png",
			badge: "Staff Pick",
			rating: 5,
			featured: true,
			sortOrder: 1,
		},
		{
			nameEn: "Hydrating Day Cream",
			nameHe: "קרם לחות יומי",
			category: "Moisturizers",
			descriptionEn: "Rich yet lightweight day cream with hyaluronic acid and ceramides. Provides 24-hour hydration and strengthens the skin barrier.",
			descriptionHe: "קרם יום עשיר אך קליל עם חומצה היאלורונית וצראמידים. מספק לחות ל-24 שעות ומחזק את מחסום העור.",
			price: "₪52",
			size: "50ml",
			image: "/assets/products/cream-jar.png",
			rating: 5,
			featured: false,
			sortOrder: 2,
		},
		{
			nameEn: "Night Recovery Cream",
			nameHe: "קרם לילה משקם",
			category: "Moisturizers",
			descriptionEn: "An intensive overnight treatment that repairs and regenerates while you sleep. Contains retinol, peptides, and plant stem cells.",
			descriptionHe: "טיפול לילה אינטנסיבי שמשקם ומחדש בזמן השינה. מכיל רטינול, פפטידים ותאי גזע צמחיים.",
			price: "₪72",
			size: "50ml",
			image: "/assets/products/cream-jar.png",
			rating: 4,
			featured: false,
			sortOrder: 3,
		},
		{
			nameEn: "Retinol Renewal Serum",
			nameHe: "סרום רטינול מחדיש",
			category: "Serums",
			descriptionEn: "A gentle 0.5% retinol serum that reduces fine lines, improves texture, and reveals younger-looking skin. Ideal for retinol beginners.",
			descriptionHe: "סרום רטינול עדין של 0.5% שמפחית קמטים, משפר מרקם וחושף עור צעיר יותר. אידיאלי למתחילים בשימוש ברטינול.",
			price: "₪58",
			size: "30ml",
			image: "/assets/products/serum-bottle.png",
			rating: 5,
			featured: false,
			sortOrder: 4,
		},
		{
			nameEn: "Mineral Sunscreen SPF 50",
			nameHe: "משחה מינרלית SPF 50",
			category: "Sun Protection",
			descriptionEn: "A lightweight, non-comedogenic mineral sunscreen with SPF 50. Invisible on all skin tones — no white cast. Reef-safe formula.",
			descriptionHe: "משחה להגנה מהשמש מינרלית קלילה ולא קומדוגנית עם SPF 50. בלתי נראה בכל גוונים — ללא סימן לבן. נוסחה בטוחה לשוניות האלמוגים.",
			price: "₪42",
			size: "50ml",
			image: "/assets/products/luxury-bottle.png",
			badge: "Essential",
			rating: 5,
			featured: true,
			sortOrder: 5,
		},
		{
			nameEn: "Exfoliating Toner (AHA/BHA)",
			nameHe: "טונר מקלף (AHA/BHA)",
			category: "Cleansers",
			descriptionEn: "A gentle chemical exfoliant with 5% glycolic acid and 1% salicylic acid. Use 2-3 times per week for smoother, brighter skin.",
			descriptionHe: "חומר קילוף כימי עדין עם 5% חומצה גליקולית ו-1% חומצה סליצילית. השתמשי 2-3 פעמים בשבוע לעור חלק ובהיר יותר.",
			price: "₪35",
			size: "200ml",
			image: "/assets/products/luxury-bottle.png",
			rating: 4,
			featured: false,
			sortOrder: 6,
		},
		{
			nameEn: "Peptide Eye Serum",
			nameHe: "סרום פפטידים לעיניים",
			category: "Serums",
			descriptionEn: "A targeted eye treatment that reduces dark circles, puffiness, and fine lines. Lightweight formula absorbs instantly without irritation.",
			descriptionHe: "טיפול ייעודי לעיניים שמפחית עיגולים כהים, נפיחות וקמטים עדינים. נוסחה קלילה שנבלעת מיידית ללא גירוי.",
			price: "₪48",
			size: "15ml",
			image: "/assets/products/serum-bottle.png",
			rating: 5,
			featured: false,
			sortOrder: 7,
		},
	];

	for (const p of products) {
		await db.product.create({ data: p });
	}
	console.log(`✅ Seeded ${products.length} products`);

	// ─── Services ──────────────────────────────────────────
	const services = [
		{
			category: "Clinic",
			titleEn: "פלזמה ליפטינג (הסרת וצמצום קמטים)",
			titleHe: "פלזמה ליפטינג (הסרת וצמצום קמטים)",
			descriptionEn:
				"טיפול בעט פלזמה באזורי קמטים בפנים, בהתאמה אישית אחרי אבחון.",
			descriptionHe:
				"טיפול בעט פלזמה באזורי קמטים בפנים, בהתאמה אישית אחרי אבחון.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 0,
		},
		{
			category: "Clinic",
			titleEn: "טיפולי קילוף וחידוש",
			titleHe: "טיפולי קילוף וחידוש",
			descriptionEn: "קילוף מבוקר לחידוש המרקם והגוון, בהתאמה לסוג העור.",
			descriptionHe: "קילוף מבוקר לחידוש המרקם והגוון, בהתאמה לסוג העור.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 1,
		},
		{
			category: "Clinic",
			titleEn: "טיפולי אולטרסאונד להמסת שומן",
			titleHe: "טיפולי אולטרסאונד להמסת שומן",
			descriptionEn:
				"טיפול באולטרסאונד לאזורים עם הצטברות שומן מקומית, אחרי אבחון אישי.",
			descriptionHe:
				"טיפול באולטרסאונד לאזורים עם הצטברות שומן מקומית, אחרי אבחון אישי.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 2,
		},
		{
			category: "Clinic",
			titleEn: "הסרת צלקת קלואידית",
			titleHe: "הסרת צלקת קלואידית",
			descriptionEn: "טיפול בצלקת קלואידית, בהתאמה למצב הצלקת ולאזור בגוף.",
			descriptionHe: "טיפול בצלקת קלואידית, בהתאמה למצב הצלקת ולאזור בגוף.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 3,
		},
		{
			category: "Clinic",
			titleEn: "הסרת סרחי עור",
			titleHe: "הסרת סרחי עור",
			descriptionEn: "הסרת סרחי עור באזורים שונים בגוף, אחרי אבחון קצר בקליניקה.",
			descriptionHe: "הסרת סרחי עור באזורים שונים בגוף, אחרי אבחון קצר בקליניקה.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 4,
		},
		{
			category: "Clinic",
			titleEn: "הסרת קסנטלזמה",
			titleHe: "הסרת קסנטלזמה",
			descriptionEn: "הסרת קסנטלזמה (משקעי שומן בעפעפיים) אחרי אבחון אישי.",
			descriptionHe: "הסרת קסנטלזמה (משקעי שומן בעפעפיים) אחרי אבחון אישי.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 5,
		},
		{
			category: "Clinic",
			titleEn: "טיפול לצלקות פוסט אקנה",
			titleHe: "טיפול לצלקות פוסט אקנה",
			descriptionEn: "טיפול בצלקות שנשארו אחרי אקנה, בהתאמה לסוג הצלקת ולעור.",
			descriptionHe: "טיפול בצלקות שנשארו אחרי אקנה, בהתאמה לסוג הצלקת ולעור.",
			duration: "בהתאמה אישית",
			price: "",
			featuresEn: [],
			featuresHe: [],
			sortOrder: 6,
		},
	];
	for (const s of services) {
		await db.service.create({ data: s });
	}
	console.log(`✅ Seeded ${services.length} services`);

	// ─── Site Settings ─────────────────────────────────────
	const settings = [
		{ key: "siteName", valueEn: "Sarit Elkayam", valueHe: "שרית אלקיים", category: "general" },
		{
			key: "siteNameFull",
			valueEn: "Sarit Elkayam",
			valueHe: "שרית אלקיים",
			category: "general",
		},
		{
			key: "tagline",
			valueEn: "Professional cosmetician for your natural beauty",
			valueHe: "קוסמטיקאית מקצועית לטיפוח היופי הטבעי שלך",
			category: "general",
		},
		{ key: "phone", valueEn: "+972-50-000-0000", valueHe: "+972-50-000-0000", category: "contact" },
		{ key: "email", valueEn: "hello@saritelkayam.com", valueHe: "hello@saritelkayam.com", category: "contact" },
		{ key: "address", valueEn: "Beauty Street 123, Tel Aviv", valueHe: "רח' היופי 123, תל אביב", category: "contact" },
		{ key: "instagram", valueEn: "https://instagram.com/sarit.elkayam", valueHe: "https://instagram.com/sarit.elkayam", category: "social" },
		{ key: "facebook", valueEn: "https://facebook.com/sarit.elkayam", valueHe: "https://facebook.com/sarit.elkayam", category: "social" },
		{ key: "hoursSunThu", valueEn: "09:00 – 19:00", valueHe: "09:00 – 19:00", category: "hours" },
		{ key: "hoursFri", valueEn: "09:00 – 14:00", valueHe: "09:00 – 14:00", category: "hours" },
		{ key: "hoursSat", valueEn: "Closed", valueHe: "סגור", category: "hours" },
	];

	for (const s of settings) {
		await db.siteSetting.upsert({
			where: { key: s.key },
			update: { valueEn: s.valueEn, valueHe: s.valueHe, category: s.category },
			create: s,
		});
	}
	console.log(`✅ Seeded ${settings.length} settings`);

	console.log("✅ Seed complete!");
}

main()
	.catch((e) => {
		console.error("Seed failed:", e);
		process.exit(1);
	})
	.finally(async () => {
		await db.$disconnect();
	});
