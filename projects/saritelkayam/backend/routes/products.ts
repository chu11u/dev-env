import { Router, Request, Response } from "express";
import db from "../lib/db";
import { PUBLIC_BRAND_PRODUCTS } from "../lib/brands";

const router = Router();

const stripPrice = <T extends { price?: unknown }>({
	price: _price,
	...rest
}: T) => rest;

// ─── Public Routes ───────────────────────────────────────
// Served from a static in-repo list; these routes never query the data store.

// GET /api/products — List all products
router.get("/products", (_req: Request, res: Response) => {
	res.json(PUBLIC_BRAND_PRODUCTS.map(stripPrice));
});

// GET /api/products/featured — List only featured products
router.get("/products/featured", (_req: Request, res: Response) => {
	res.json(PUBLIC_BRAND_PRODUCTS.filter((p) => p.featured).map(stripPrice));
});

// GET /api/products/category/:category — Filter by category
router.get("/products/category/:category", (req: Request, res: Response) => {
	const category = String(req.params.category);
	res.json(
		PUBLIC_BRAND_PRODUCTS.filter((p) => p.category === category).map(
			stripPrice,
		),
	);
});

// ─── Admin Routes ────────────────────────────────────────

// GET /api/admin/products — List all products
router.get("/admin/products", async (_req: Request, res: Response) => {
	try {
		const products = await db.product.findMany({
			orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
		});
		res.json(products);
	} catch (error) {
		console.error("GET /admin/products error:", error);
		res.status(500).json({ error: "Failed to fetch products" });
	}
});

// POST /api/admin/products — Create product
router.post("/admin/products", async (req: Request, res: Response) => {
	try {
		const {
			nameEn,
			nameHe,
			category,
			descriptionEn,
			descriptionHe,
			price,
			size,
			image,
			badge,
			rating,
			featured,
			sortOrder,
		} = req.body;

		const product = await db.product.create({
			data: {
				nameEn,
				nameHe,
				category,
				descriptionEn,
				descriptionHe,
				price,
				size,
				image,
				badge,
				rating,
				featured,
				sortOrder,
			},
		});

		res.status(201).json(product);
	} catch (error) {
		console.error("POST /admin/products error:", error);
		res.status(500).json({ error: "Failed to create product" });
	}
});

// PUT /api/admin/products/:id — Update product
router.put("/admin/products/:id", async (req: Request, res: Response) => {
	try {
		const productId = String(req.params.id);
		const existing = await db.product.findUnique({
			where: { id: productId },
		});
		if (!existing) {
			return res.status(404).json({ error: "Product not found" });
		}

		const product = await db.product.update({
			where: { id: productId },
			data: {
				...req.body,
			},
		});

		res.json(product);
	} catch (error) {
		console.error("PUT /admin/products/:id error:", error);
		res.status(500).json({ error: "Failed to update product" });
	}
});

// DELETE /api/admin/products/:id — Delete product
router.delete(
	"/admin/products/:id",
	async (req: Request, res: Response) => {
		try {
			const productId = String(req.params.id);
			const existing = await db.product.findUnique({
				where: { id: productId },
			});
			if (!existing) {
				return res.status(404).json({ error: "Product not found" });
			}

			await db.product.delete({ where: { id: productId } });
			res.json({ success: true });
		} catch (error) {
			console.error("DELETE /admin/products/:id error:", error);
			res.status(500).json({ error: "Failed to delete product" });
		}
	},
);

export default router;
