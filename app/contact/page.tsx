import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "../lib/seo";

const TITLE = "Contact Us — Nilakottai Flower Market, Dindigul";
const DESCRIPTION =
  "Get in touch with SRH Garlands at Nilakottai Flower Market, Dindigul (624208). Call +91 97908 36080 or send an enquiry for custom wedding garlands, temple offerings, bridal sets, and floral decoration bookings.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/contact`,
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: `Contact ${SITE_NAME}, Nilakottai` }],
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
