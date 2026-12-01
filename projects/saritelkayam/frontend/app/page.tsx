import HeroSection from "@/components/sections/HeroSection";
import {
  ApproachSection,
  ProcessSection,
} from "@/components/sections/BrandStorySections";
import ServicesPreview from "@/components/sections/ServicesPreview";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import ProductsPreview from "@/components/sections/ProductsPreview";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogPreview from "@/components/sections/BlogPreview";
import CTASection from "@/components/sections/CTASection";
import { getHomepageBlogPosts } from "@/lib/blog";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getHomepageBlogPosts();

  return (
    <>
      <HeroSection />
      <ApproachSection />
      <ProcessSection />
      <ServicesPreview />
      <BeforeAfterSection />
      <ProductsPreview />
      <TestimonialsSection />
      <BlogPreview initialPosts={posts} />
      <CTASection />
    </>
  );
}