import * as fs from "fs";
import * as path from "path";

export const DEFAULT_CONTENT_DIR = path.join(
  process.cwd(),
  "..",
  "frontend",
  "public",
  "content",
  "posts",
);

function escapeYaml(value: string): string {
  if (!value) return "";
  if (
    /[[:\{\}\[\]]/.test(value) ||
    value.includes("#") ||
    value.includes("'") ||
    value.includes('"')
  ) {
    return `"${value.replace(/"/g, '\\"')}"`;
  }
  return value;
}

export function publicMarkdownPath(
  slug: string,
  contentDir: string = DEFAULT_CONTENT_DIR,
): string {
  return path.join(contentDir, `${path.basename(slug)}.md`);
}

export function removePublicMarkdownForSlug(
  slug: string,
  contentDir: string = DEFAULT_CONTENT_DIR,
): void {
  const filePath = publicMarkdownPath(slug, contentDir);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    console.log(`Markdown removed: ${filePath}`);
  }
}

/** Writes markdown only for PUBLISHED posts; removes public file when not published. */
export function savePostAsMarkdown(
  post: {
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    featuredImage?: string | null;
    showOnHomepage?: boolean;
    status: string;
    publishedAt?: Date | string | null;
    authors?: { name: string }[];
  } | null,
  contentDir: string = DEFAULT_CONTENT_DIR,
): void {
  if (!post) return;

  if (post.status !== "PUBLISHED") {
    removePublicMarkdownForSlug(post.slug, contentDir);
    return;
  }

  const authors = post.authors?.map((a) => a.name).join(", ") || "";
  const publishedAt =
    post.publishedAt instanceof Date
      ? post.publishedAt.toISOString()
      : post.publishedAt || "";

  const frontmatter = `---
title: ${escapeYaml(post.title)}
slug: ${post.slug}
excerpt: ${escapeYaml(post.excerpt)}
featuredImage: ${post.featuredImage || ""}
showOnHomepage: ${post.showOnHomepage ? "true" : "false"}
status: ${post.status}
publishedAt: ${publishedAt}
authors: ${escapeYaml(authors)}
---

${post.content}`;

  if (!fs.existsSync(contentDir)) {
    fs.mkdirSync(contentDir, { recursive: true });
  }

  const filePath = publicMarkdownPath(post.slug, contentDir);
  fs.writeFileSync(filePath, frontmatter, "utf-8");
  console.log(`Markdown written: ${filePath}`);
}