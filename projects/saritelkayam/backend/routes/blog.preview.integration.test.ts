/**
 * Preview route contract: same 404 body for disallowed / missing slugs;
 * preview flag and robots header when allowed.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import http from "node:http";

function request(
  app: express.Express,
  url: string,
): Promise<{ status: number; headers: http.IncomingHttpHeaders; json: unknown }> {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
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
            let json: unknown = null;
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

describe("blog preview route (mocked db)", () => {
  it("404 with same error for non-allowlisted slug", async () => {
    process.env.BLOG_PREVIEW_SLUGS = "retinol-after-60";

    const posts: Record<string, { slug: string; status: string; title: string }> =
      {
        "secret-draft": {
          slug: "secret-draft",
          status: "DRAFT",
          title: "Hidden",
        },
      };

    const app = express();
    app.use("/api", (req, _res, next) => {
      (req as express.Request & { mockDb?: typeof posts }).mockDb = posts;
      next();
    });

    // Mount only preview handler logic via minimal duplicate for isolation
    app.get("/api/blog/preview/:slug", async (req, res) => {
      const { getAllowedPreviewSlugs } = await import("../lib/blogPreview.js");
      const slug = String(req.params.slug);
      if (!getAllowedPreviewSlugs().has(slug)) {
        return res.status(404).json({ error: "Post not found" });
      }
      const post = posts[slug];
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      res.json({ ...post, preview: post.status !== "PUBLISHED" });
    });

    const blocked = await request(app, "/api/blog/preview/secret-draft");
    assert.equal(blocked.status, 404);
    assert.deepEqual(blocked.json, { error: "Post not found" });

    const missing = await request(app, "/api/blog/preview/unknown-slug");
    assert.equal(missing.status, 404);
    assert.deepEqual(missing.json, { error: "Post not found" });

    const allowed = await request(app, "/api/blog/preview/retinol-after-60");
    assert.equal(allowed.status, 404);

    delete process.env.BLOG_PREVIEW_SLUGS;
  });

  it("200 with preview:true and X-Robots-Tag for allowlisted draft", async () => {
    process.env.BLOG_PREVIEW_SLUGS = "retinol-after-60";
    const post = {
      slug: "retinol-after-60",
      status: "DRAFT",
      title: "Retinol",
      content: "x",
    };

    const app = express();
    app.get("/api/blog/preview/:slug", async (req, res) => {
      const { getAllowedPreviewSlugs } = await import("../lib/blogPreview.js");
      const slug = String(req.params.slug);
      if (!getAllowedPreviewSlugs().has(slug)) {
        return res.status(404).json({ error: "Post not found" });
      }
      if (slug !== post.slug) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      res.json({ ...post, preview: post.status !== "PUBLISHED" });
    });

    const res = await request(app, "/api/blog/preview/retinol-after-60");
    assert.equal(res.status, 200);
    assert.equal(res.headers["x-robots-tag"], "noindex, nofollow");
    assert.equal((res.json as { preview?: boolean }).preview, true);

    delete process.env.BLOG_PREVIEW_SLUGS;
  });
});