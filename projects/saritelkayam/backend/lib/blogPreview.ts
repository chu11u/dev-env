/** Comma-separated slugs from BLOG_PREVIEW_SLUGS (trimmed); empty/unset → none. */
export function getAllowedPreviewSlugs(
  raw: string | undefined = process.env.BLOG_PREVIEW_SLUGS,
): Set<string> {
  if (!raw?.trim()) return new Set();
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

export function isPreviewSlugAllowed(
  slug: string,
  allowed: Set<string> = getAllowedPreviewSlugs(),
): boolean {
  return allowed.has(slug);
}