import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "../lib/seo";

const TITLE = "About Us — Our Story & Craftsmanship in Nilakottai";
const DESCRIPTION =
  "Learn the story of SRH Garlands, a traditional flower shop in Nilakottai dedicated to preserving floral artistry. Discover our mission, fresh flower sourcing, handcrafted techniques, and commitment to every celebration.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/about`,
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: `About ${SITE_NAME}, Nilakottai` }],
  },
};

export default function AboutLayout({ children }: { children: ReactNode }) {
  return children;
}
