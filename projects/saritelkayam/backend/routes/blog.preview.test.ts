import { describe, it, before, after, afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import express, { type Express, type Router } from "express";
import http from "node:http";

type PreviewPost = {
  slug: string;
  status: string;
  title: string;
  content: string;
  authors: { id: string; name: string }[];
};

const postsBySlug = new Map<string, PreviewPost>();
const fakePrisma = {
  post: {
    findUnique: async ({ where }: { where: { slug: string } }) =>
      postsBySlug.get(where.slug) ?? null,
  },
};
const g = globalThis as unknown as { prisma?: unknown };
let savedPrisma: unknown;
let previewApp: Express;

function request(
  url: string,
): Promise<{ status: number; headers: http.IncomingHttpHeaders; json: unknown }> {
  return new Promise((resolve, reject) => {
    const server = previewApp.listen(0, () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        server.close();
        reject(new Error("no port"));
        return;
      }
      http
        .get(`http://127.0.0.1:${addr.port}${url}`, (res) => {
          const chunks: Buffer[] = [];
          res.on("data", (c) => chunks.push(c));
          res.on("end", () => {
            server.close();
            const body = Buffer.concat(chunks).toString("utf-8");
            let json: unknown;
            try {
              json = JSON.parse(body);
            } catch {
              json = body;
            }
            resolve({ status: res.statusCode || 0, headers: res.headers, json });
          });
        })
        .on("error", (e) => {
          server.close();
          reject(e);
        });
    });
  });
}

let savedBlogPreviewSlugs: string | undefined;

before(async () => {
  savedPrisma = g.prisma;
  g.prisma = fakePrisma;
  const { default: blogRouter } = await import("./blog");
  previewApp = express();
  previewApp.use("/api", blogRouter as Router);
});

after(() => {
  if (savedPrisma === undefined) delete g.prisma;
  else g.prisma = savedPrisma;
});

beforeEach(() => {
  savedBlogPreviewSlugs = process.env.BLOG_PREVIEW_SLUGS;
  postsBySlug.clear();
});

afterEach(() => {
  if (savedBlogPreviewSlugs === undefined) delete process.env.BLOG_PREVIEW_SLUGS;
  else process.env.BLOG_PREVIEW_SLUGS = savedBlogPreviewSlugs;
});

const draftPost = (): PreviewPost => ({
  slug: "retinol-after-60",
  status: "DRAFT",
  title: "Retinol",
  content: "body",
  authors: [{ id: "a1", name: "Sarit" }],
});

describe("GET /api/blog/preview/:slug (real blog router)", () => {
  it("returns 200 with preview:true and X-Robots-Tag for allowlisted DRAFT", async () => {
    process.env.BLOG_PREVIEW_SLUGS = "retinol-after-60";
    postsBySlug.set("retinol-after-60", draftPost());
    const res = await request("/api/blog/preview/retinol-after-60");
    assert.equal(res.status, 200);
    assert.equal(res.headers["x-robots-tag"], "noindex, nofollow");
    assert.equal((res.json as { preview?: boolean }).preview, true);
  });

  it("returns 404 Post not found for non-allowlisted DRAFT", async () => {
    process.env.BLOG_PREVIEW_SLUGS = "retinol-after-60";
    postsBySlug.set("secret-draft", {
      slug: "secret-draft",
      status: "DRAFT",
      title: "Hidden",
      content: "x",
      authors: [],
    });
    const res = await request("/api/blog/preview/secret-draft");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "Post not found" });
  });

  it("returns 404 Post not found when allowlisted but post missing", async () => {
    process.env.BLOG_PREVIEW_SLUGS = "retinol-after-60";
    const res = await request("/api/blog/preview/retinol-after-60");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "Post not found" });
  });

  it("returns 404 when BLOG_PREVIEW_SLUGS unset even for existing draft", async () => {
    delete process.env.BLOG_PREVIEW_SLUGS;
    postsBySlug.set("retinol-after-60", draftPost());
    const res = await request("/api/blog/preview/retinol-after-60");
    assert.equal(res.status, 404);
    assert.deepEqual(res.json, { error: "Post not found" });
  });
});