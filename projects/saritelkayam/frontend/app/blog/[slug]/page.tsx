import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getBlogSlugs } from "@/lib/blog";
import BlogPostContent from "./BlogPostContent";

export const dynamicParams = true;
/** Preview slugs are not known at build time; avoid static caching for post pages. */
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  try {
    return getBlogSlugs().map((slug: string) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);
  if (!post) {
    return {
      title: "Blog Post Not Found | Sarit Elkayam",
      description: "The requested blog post could not be found.",
    };
  }
  const metadata: Metadata = {
    title: `${post.title} | Sarit Elkayam Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
    },
  };
  if (post.preview) {
    metadata.robots = { index: false, follow: false };
  }
  return metadata;
}

export default async function BlogPostPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  return <BlogPostContent post={post} />;
}
