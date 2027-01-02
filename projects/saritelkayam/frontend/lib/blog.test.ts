import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { getBlogPostBySlug } from "./blog.js";

const HOST = "test-backend";
const PORT = "3999";
const API = `http://${HOST}:${PORT}`;

function mockJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    },
  } as Response;
}

const baseApiPost = {
  id: "1",
  title: "Test Post",
  slug: "my-post",
  excerpt: "Short excerpt",
  content: "Body content for read time",
  featuredImage: null as string | null,
  publishedAt: "2025-06-01T12:00:00Z",
  createdAt: "2025-06-01T12:00:00Z",
};

describe("getBlogPostBySlug", () => {
  let originalFetch: typeof globalThis.fetch;
  let originalHost: string | undefined;
  let originalPort: string | undefined;
  let originalCwd: string;
  let tempRoot: string;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    originalHost = process.env.BACKEND_HOST;
    originalPort = process.env.BACKEND_PORT;
    originalCwd = process.cwd();
    process.env.BACKEND_HOST = HOST;
    process.env.BACKEND_PORT = PORT;
    tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sarit-blog-test-"));
    fs.mkdirSync(path.join(tempRoot, "public", "content", "posts"), {
      recursive: true,
    });
    process.chdir(tempRoot);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalHost === undefined) delete process.env.BACKEND_HOST;
    else process.env.BACKEND_HOST = originalHost;
    if (originalPort === undefined) delete process.env.BACKEND_PORT;
    else process.env.BACKEND_PORT = originalPort;
    process.chdir(originalCwd);
    fs.rmSync(tempRoot, { recursive: true, force: true });
  });

  it("published 200 returns post with preview false; preview URL is not called", async () => {
    const urls: string[] = [];
    globalThis.fetch = async (input) => {
      urls.push(String(input));
      if (String(input) === `${API}/api/blog/posts/my-post`) {
        return mockJsonResponse({
          ...baseApiPost,
          status: "PUBLISHED",
        });
      }
      return mockJsonResponse(null, 404);
    };

    const post = await getBlogPostBySlug("my-post");
    assert.ok(post);
    assert.equal(post.slug, "my-post");
    assert.equal(post.preview, false);
    assert.equal(urls.length, 1);
    assert.match(urls[0], /\/api\/blog\/posts\//);
    assert.ok(!urls.some((u) => u.includes("/preview/")));
  });

  it("published 404 then preview 200 returns preview post; calls published then preview", async () => {
    const urls: string[] = [];
    globalThis.fetch = async (input) => {
      const url = String(input);
      urls.push(url);
      if (url === `${API}/api/blog/posts/my-post`) {
        return mockJsonResponse(null, 404);
      }
      if (url === `${API}/api/blog/preview/my-post`) {
        return mockJsonResponse({
          ...baseApiPost,
          status: "DRAFT",
          preview: true,
        });
      }
      return mockJsonResponse(null, 404);
    };

    const post = await getBlogPostBySlug("my-post");
    assert.ok(post);
    assert.equal(post.preview, true);
    assert.deepEqual(
      urls.map((u) => (u.includes("/preview/") ? "preview" : "published")),
      ["published", "preview"],
    );
  });

  it("both APIs 404 and no markdown file returns null", async () => {
    globalThis.fetch = async () => mockJsonResponse(null, 404);
    const post = await getBlogPostBySlug("missing-slug");
    assert.equal(post, null);
  });

  it("does not return markdown with status DRAFT when APIs fail", async () => {
    const slug = "draft-only";
    const mdPath = path.join(
      tempRoot,
      "public",
      "content",
      "posts",
      `${slug}.md`,
    );
    fs.writeFileSync(
      mdPath,
      `---
status: DRAFT
title: Draft Title
date: 2025-01-01
---
Draft body
`,
      "utf-8",
    );
    globalThis.fetch = async () => mockJsonResponse(null, 404);
    const post = await getBlogPostBySlug(slug);
    assert.equal(post, null);
  });
});