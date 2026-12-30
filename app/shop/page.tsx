import type { Metadata } from "next";
import ShopClient from "./ShopClient";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "../lib/seo";

const TITLE = "Shop Handcrafted Garlands & Floral Decorations";
const DESCRIPTION =
  "Explore fresh, handcrafted flower garlands from SRH Garlands in Nilakottai, Dindigul — including wedding garlands, temple garlands, cardamom and vetiver garlands, baby shower garlands, bridal floral sets, and custom occasion decorations.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/shop`,
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: `${SITE_NAME} Garland Collection` }],
  },
};

export default function ShopPage() {
  return <ShopClient />;
}
