export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://flower-ecom.vercel.app").replace(/\/+$/, "");

export const SITE_NAME = "SRH Garlands";

export const DEFAULT_TITLE = "SRH Garlands | Fresh Flower Shop & Handcrafted Garlands in Nilakottai";

export const DEFAULT_DESCRIPTION =
  "SRH Garlands is a trusted flower shop in Nilakottai, Dindigul, specializing in fresh, handcrafted wedding garlands, temple garlands, cardamom and vetiver garlands, baby shower garlands, bridal floral sets, and traditional floral decorations.";

export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/ld4cpmpd/image/upload/v1798264419/florenza/o9mifhxdszisehuxx7um.png";

export const STORE_ADDRESS = {
  streetAddress: "Nilakottai Flower Market",
  addressLocality: "Nilakottai",
  addressRegion: "Tamil Nadu",
  postalCode: "624208",
  addressCountry: "IN",
};

export const STORE_PHONE = "+919790836080";
export const STORE_EMAIL = "srhgarlands@gmail.com";

export const SEO_KEYWORDS = [
  "SRH Garlands",
  "Nilakottai flower shop",
  "flower shop in Nilakottai",
  "Nilakottai flower market",
  "garland shop in Nilakottai",
  "Dindigul flower shop",
  "Dindigul garlands",
  "handcrafted flower garlands",
  "wedding garlands Tamil Nadu",
  "marriage garlands Nilakottai",
  "temple garlands",
  "cardamom garlands",
  "vetiver garlands",
  "baby shower garlands",
  "bridal makeup floral set",
  "traditional floral decorations",
  "custom flower garlands",
  "fresh flower garlands India",
  "same-day flower garlands Nilakottai",
];

export const FLORIST_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Florist",
  name: SITE_NAME,
  url: SITE_URL,
  logo: DEFAULT_OG_IMAGE,
  image: DEFAULT_OG_IMAGE,
  description: DEFAULT_DESCRIPTION,
  telephone: STORE_PHONE,
  email: STORE_EMAIL,
  address: {
    "@type": "PostalAddress",
    ...STORE_ADDRESS,
  },
  areaServed: [
    { "@type": "City", name: "Nilakottai" },
    { "@type": "City", name: "Dindigul" },
    { "@type": "City", name: "Madurai" },
    { "@type": "City", name: "Theni" },
    { "@type": "State", name: "Tamil Nadu" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Handcrafted Garlands & Floral Decorations",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Wedding Garlands" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Temple Garlands" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Floral Decorations" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Cardamom & Vetiver Garlands" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Baby Shower Garlands" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Bridal Makeup Floral Sets" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom Floral Garlands" } },
    ],
  },
};
