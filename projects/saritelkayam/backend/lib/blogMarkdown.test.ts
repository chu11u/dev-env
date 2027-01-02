import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  publicMarkdownPath,
  removePublicMarkdownForSlug,
  savePostAsMarkdown,
} from "./blogMarkdown.js";

describe("savePostAsMarkdown", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-md-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const samplePost = {
    slug: "retinol-after-60",
    title: "Test",
    excerpt: "Excerpt",
    content: "Body",
    status: "DRAFT" as const,
    featuredImage: null,
    showOnHomepage: false,
    publishedAt: null,
    authors: [{ name: "Sarit" }],
  };

  it("does not write markdown for DRAFT posts", () => {
    savePostAsMarkdown({ ...samplePost, status: "DRAFT" }, tmpDir);
    assert.equal(
      fs.existsSync(publicMarkdownPath("retinol-after-60", tmpDir)),
      false,
    );
  });

  it("writes markdown only for PUBLISHED posts", () => {
    savePostAsMarkdown({ ...samplePost, status: "PUBLISHED" }, tmpDir);
    const file = publicMarkdownPath("retinol-after-60", tmpDir);
    assert.equal(fs.existsSync(file), true);
    const text = fs.readFileSync(file, "utf-8");
    assert.match(text, /status: PUBLISHED/);
  });

  it("removes public markdown when post is saved as DRAFT", () => {
    savePostAsMarkdown({ ...samplePost, status: "PUBLISHED" }, tmpDir);
    savePostAsMarkdown({ ...samplePost, status: "DRAFT" }, tmpDir);
    assert.equal(
      fs.existsSync(publicMarkdownPath("retinol-after-60", tmpDir)),
      false,
    );
  });

  it("removePublicMarkdownForSlug deletes existing file", () => {
    fs.writeFileSync(
      publicMarkdownPath("x", tmpDir),
      "---\n---\n",
      "utf-8",
    );
    removePublicMarkdownForSlug("x", tmpDir);
    assert.equal(fs.existsSync(publicMarkdownPath("x", tmpDir)), false);
  });
});