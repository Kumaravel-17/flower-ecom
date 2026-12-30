import type { Metadata } from "next";
import HeroBanner from "./sections/HeroBanner";
import AtelierStory from "./sections/AtelierStory";
import Occasions from "./sections/Occasions";
import FeaturedProducts from "./sections/FeaturedProducts";
import WhyUs from "./sections/WhyUs";
import Testimonials from "./sections/Testimonials";
import FaqSection from "./sections/FaqSection";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  FLORIST_JSON_LD,
  SITE_NAME,
  SITE_URL,
} from "./lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: DEFAULT_TITLE,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: `${SITE_NAME} — Nilakottai Flower Shop` }],
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen font-dm-sans text-[#1c1b1b]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FLORIST_JSON_LD) }}
      />
      <HeroBanner />
      <AtelierStory />
      <Occasions />
      <FeaturedProducts />
      <WhyUs />
      <Testimonials />
      <FaqSection />
    </div>
  );
}
