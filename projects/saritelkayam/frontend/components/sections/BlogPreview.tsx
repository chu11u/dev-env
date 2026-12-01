"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/layout/Section";
import { useTranslation } from "@/lib/i18n";
import type { BlogPost } from "@/lib/blog";

interface PreviewPost {
  slug: string;
  title: string;
  excerpt: string;
  featuredImage: string;
  date: string;
  readTime: number;
}

function toPreview(post: BlogPost): PreviewPost {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    featuredImage: post.coverImage || "/assets/blog/featured-skincare.png",
    date: post.date,
    readTime: post.readTime,
  };
}

function isExcludedPost(post: PreviewPost): boolean {
  return (
    post.slug === "natural-makeup-guide" || post.title.includes("איפור")
  );
}

const cardVariants = {
  hidden: { y: 24 },
  visible: {
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

interface BlogPreviewProps {
  /** Server-fetched featured posts — baked into SSR HTML. */
  initialPosts?: BlogPost[];
}

export function BlogPreview({ initialPosts = [] }: BlogPreviewProps) {
  const { t, locale } = useTranslation();
  const shouldReduce = useReducedMotion();
  const posts = initialPosts.map(toPreview).filter((post) => !isExcludedPost(post));
  const dateLocale = locale === "he" ? "he-IL" : "en-US";
  const sectionTitle = locale === "he" ? "טיפים וחדשים" : t.blogTitle;

  if (posts.length === 0) {
    return null;
  }

  return (
    <Section title={sectionTitle} subtitle={t.blogSubtitle} bg="white" className="bg-[#F8F4F0]">
      <div className="mx-auto mb-10 max-w-3xl">
        <motion.figure
          className="overflow-hidden rounded-2xl border border-[#E9DDD7] bg-white shadow-sm"
          initial={shouldReduce ? false : { opacity: 0, y: 16 }}
          whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <div className="relative flex min-h-[200px] w-full items-center justify-center bg-[#FFFFFF] p-4 md:min-h-[280px] md:p-6">
            <Image
              src="/brand/v3/designs/myth-fact.jpg"
              alt="מיתוס או עובדה? — טיפים ומידע מקצועי מהקליניקה של שרית אלקיים"
              width={960}
              height={540}
              className="h-auto w-full max-h-[420px] object-contain"
              sizes="(max-width: 768px) 100vw, 768px"
              priority={false}
            />
          </div>
        </motion.figure>
      </div>

      <motion.div
        className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.12, delayChildren: 0.1 },
          },
        }}
        initial={shouldReduce ? false : "hidden"}
        whileInView={shouldReduce ? undefined : "visible"}
        viewport={{ once: true, margin: "-100px" }}
      >
        {posts.map((post) => (
          <motion.div
            key={post.slug}
            variants={shouldReduce ? undefined : cardVariants}
          >
            <Card className="flex h-full flex-col overflow-hidden border border-[#E9DDD7] bg-white hover:-translate-y-1 transition-transform duration-200 ease-[0.4,0,0.2,1]">
              <div className="relative h-48 bg-[#F8F4F0]">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="mb-2 font-heading text-lg font-semibold text-[#4A0D1E] md:text-xl">
                  <a
                    href={`/blog/${post.slug}`}
                    className="rounded-sm text-[#4A0D1E] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#4A0D1E] focus-visible:ring-offset-2"
                  >
                    {post.title}
                  </a>
                </h3>

                <p className="mb-4 flex-1 font-body text-sm leading-relaxed text-[#7B3D45]">
                  {post.excerpt}
                </p>

                <div className="flex items-center gap-4 border-t border-[#E9DDD7] pt-4 text-xs text-[#8A6A3C]">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} aria-hidden="true" />{" "}
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString(dateLocale, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </time>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} aria-hidden="true" /> {post.readTime}{" "}
                    {t.blogReadTime}
                  </span>
                </div>

                <div className="mt-4 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    href={`/blog/${post.slug}`}
                    className="border-[#4A0D1E] text-[#4A0D1E] hover:bg-[#4A0D1E] hover:text-white focus-visible:bg-[#4A0D1E] focus-visible:text-white"
                  >
                    {t.blogReadMore}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-10 text-center">
        <Button
          variant="secondary"
          size="md"
          href="/blog"
          className="bg-[#4A0D1E] text-white hover:bg-[#5E1428] focus-visible:bg-[#5E1428]"
        >
          {t.blogViewAll}
        </Button>
      </div>
    </Section>
  );
}

export default BlogPreview;