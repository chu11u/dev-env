import { describe, it } from "node:test";
import assert from "node:assert/strict";

/** Mirrors getBlogPostBySlug API resolution order for unit testing. */
async function resolvePostSlug(
  slug: string,
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>,
  base: string,
): Promise<{ source: "published" | "preview" | "markdown"; preview?: boolean } | null> {
  const encoded = encodeURIComponent(slug);

  const pub = await fetchImpl(`${base}/api/blog/posts/${encoded}`);
  if (pub.ok) {
    const post = (await pub.json()) as { status: string };
    if (post.status !== "PUBLISHED") return null;
    return { source: "published" };
  }

  const prev = await fetchImpl(`${base}/api/blog/preview/${encoded}`, {
    cache: "no-store",
  });
  if (prev.ok) {
    const post = (await prev.json()) as { preview?: boolean };
    return { source: "preview", preview: post.preview };
  }

  return { source: "markdown" };
}

describe("getBlogPostBySlug fetch order", () => {
  it("uses published API when available", async () => {
    const calls: string[] = [];
    const result = await resolvePostSlug(
      "summer-skincare-essentials",
      async (url) => {
        calls.push(url);
        if (url.includes("/posts/")) {
          return new Response(JSON.stringify({ status: "PUBLISHED" }), {
            status: 200,
          });
        }
        return new Response("", { status: 404 });
      },
      "http://backend:3001",
    );
    assert.equal(result?.source, "published");
    assert.equal(calls.length, 1);
  });

  it("falls back to preview API on published 404", async () => {
    const result = await resolvePostSlug(
      "retinol-after-60",
      async (url) => {
        if (url.includes("/posts/")) {
          return new Response(JSON.stringify({ error: "Post not found" }), {
            status: 404,
          });
        }
        return new Response(JSON.stringify({ status: "DRAFT", preview: true }), {
          status: 200,
        });
      },
      "http://backend:3001",
    );
    assert.equal(result?.source, "preview");
    assert.equal(result?.preview, true);
  });

  it("never loads preview before trying published", async () => {
    const order: string[] = [];
    await resolvePostSlug(
      "x",
      async (url) => {
        if (url.includes("/posts/")) order.push("published");
        else order.push("preview");
        return new Response("", { status: 404 });
      },
      "http://b:3001",
    );
    assert.deepEqual(order, ["published", "preview"]);
  });
});