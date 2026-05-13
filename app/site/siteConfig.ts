import type {
  Feature,
  NavLink,
  Occasion,
  Product,
  Testimonial,
} from "../data/siteData";
import { FEATURED_PRODUCTS, HERO, OCCASIONS, TESTIMONIALS, WHY_FEATURES } from "../data/siteData";

export const SITE_CONFIG_STORAGE_KEY = "florenza-site-config-v1";

export interface SiteDesign {
  pageBackground: string;
  heroBlush: string;
  primary: string;
  accent: string;
}

export interface SiteBrand {
  logoEmoji: string;
  name: string;
  tagline: string;
}

export interface HomeHeroConfig {
  tagline: string;
  headingLinePrefix: string;
  headingItalicWord: string;
  headingLineMid: string;
  headingHighlightWord: string;
  subheading: string;
  cta: string;
  ctaSecondary: string;
  heroImage: string;
  trust1: string;
  trust2: string;
  trust3: string;
  floatingSpotlightName: string;
  floatingSpotlightPrice: string;
  freeDeliveryTitle: string;
  freeDeliverySubtitle: string;
  ratingLine: string;
  reviewsLine: string;
}

export interface ShopHeroConfig {
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface ShopSidebarConfig {
  careTitle: string;
  careBody: string;
  readMoreLabel: string;
}

export interface FeaturedSectionConfig {
  kicker: string;
  title: string;
  viewAllLabel: string;
}

export interface OccasionsSectionConfig {
  eyebrow: string;
  titleBefore: string;
  titleEm: string;
  titleAfter: string;
}

export interface WhySectionConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface TrustBadge {
  icon: string;
  label: string;
  desc: string;
}

export interface TestimonialsSectionConfig {
  eyebrow: string;
  title: string;
}

export interface NewsletterSectionConfig {
  emoji: string;
  title: string;
  description: string;
  buttonLabel: string;
  footnote: string;
}

export interface SiteFooterConfig {
  tagline: string;
  newsletterEyebrow: string;
  copyrightLine: string;
}

export interface CartConfig {
  title: string;
  emptyMessage: string;
  emptyCta: string;
  subtotalLabel: string;
  shippingLabel: string;
  taxLabel: string;
  checkoutButton: string;
}

export interface FooterColumnConfig {
  title: string;
  links: { label: string; href: string; isAdmin?: boolean }[];
}

export interface SitePricing {
  currencySymbol: string;
  multiplyFromStoredPrice: number;
}

export interface AboutConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  rootsTitle: string;
  rootsP1: string;
  rootsP2: string;
  rootsImage: string;
  stats: { end: number; suffix: string; label: string }[];
}

export interface SiteConfig {
  version: 1;
  design: SiteDesign;
  brand: SiteBrand;
  announcement: string;
  navLinks: NavLink[];
  homeHero: HomeHeroConfig;
  shopHero: ShopHeroConfig;
  shopSidebar: ShopSidebarConfig;
  homeFeatured: FeaturedSectionConfig;
  occasionsSection: OccasionsSectionConfig;
  occasions: Occasion[];
  whySection: WhySectionConfig;
  whyFeatures: Feature[];
  trustBadges: TrustBadge[];
  testimonialsSection: TestimonialsSectionConfig;
  testimonials: Testimonial[];
  newsletter: NewsletterSectionConfig;
  footer: SiteFooterConfig;
  footerColumns: FooterColumnConfig[];
  products: Product[];
  pricing: SitePricing;
  cart: CartConfig;
  about: AboutConfig;
}

const DEFAULT_TRUST: TrustBadge[] = [
  { icon: "🌸", label: "100% Fresh", desc: "Guaranteed" },
  { icon: "🚚", label: "Free Delivery", desc: "Orders over $50" },
  { icon: "💝", label: "Satisfaction", desc: "100% Guaranteed" },
  { icon: "🔒", label: "Secure", desc: "Payment Protected" },
];

export function buildDefaultSiteConfig(): SiteConfig {
  return {
    version: 1,
    design: {
      pageBackground: "#fcf9f8",
      heroBlush: "#FFF0F5",
      primary: "#db2777",
      accent: "#e6007e",
    },
    brand: {
      logoEmoji: "🌸",
      name: "Florenza",
      tagline: "Bloom Studio",
    },
    announcement:
      "🌸 Free delivery on orders above ₹999 | Same-day delivery available 🌸",
    navLinks: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/shop" },
      { label: "About", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ] satisfies NavLink[],
    homeHero: {
      tagline: HERO.tagline,
      headingLinePrefix: "Where Every",
      headingItalicWord: "Petal",
      headingLineMid: "Tells a",
      headingHighlightWord: HERO.highlight,
      subheading: HERO.subheading,
      cta: HERO.cta,
      ctaSecondary: HERO.ctaSecondary,
      heroImage:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDh7mgMvVqEAWg-8naS_5DtcU0MFoh2vjy75EkUtd-IOA3HnzQvQw3P6zjsO4RTZL-WSXCIWLvUQC5o_LxQ39eUt3vc6_0pg5QNivPW9FKncmw-NtwbjHJW32wAvy6NSLl3brO80vdFawNR6SkR3e4kXDjvQzg4EHJQrX2DkDD6aYCqbyM71HXuLk59A4YdyK4zhoOoXvx9EU3jn5LSvAlxnF1HYYTcIDzx12pUloCol53iceCVF5XfftGAAp2mqxUNw3T0qQF7n8LP",
      trust1: "Same-day delivery",
      trust2: "100% fresh guarantee",
      trust3: "12,000+ happy customers",
      floatingSpotlightName: "Rose Bliss",
      floatingSpotlightPrice: "₹4,149",
      freeDeliveryTitle: "Free Delivery",
      freeDeliverySubtitle: "Above ₹999",
      ratingLine: "4.9 Rating",
      reviewsLine: "12k+ reviews",
    },
    shopHero: {
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuAYrPmQvRqE6_wydYZmavpDyC_VneSkWymNkqCqAdSXM0Jpk1GpaQzxIdXT16JcBM32J5lOBD2al7BbLzbCZs7Wpb0MvIR_cASQW0_JDL_fe1XXhG6kyE03biuTtoeVgeUR3AVilZkk4xOoZgq4iOAMwS_HYMp7bKx9bXxR7OeWv-TbI_8nXm63MpEx8pJVe9J6jHrfDUBHY0VjfqBKwjk6A-py1Wh6or8bM1983X7jujgqTX3o7a_UoXJYmIUEKQj4kPNhruzUONBA",
      eyebrow: "Curated for October",
      title: "Seasonal Favorites",
      description:
        "Experience the ephemeral beauty of autumn blooms. Hand-picked narratives told through peonies, wild sprigs, and artisanal care.",
      primaryCta: "Shop Collection",
      secondaryCta: "Our Story",
    },
    shopSidebar: {
      careTitle: "Flower Care Tip",
      careBody:
        "Trim stems at a 45-degree angle every 2 days to maximize water absorption and extend the life of your narrative.",
      readMoreLabel: "Read More",
    },
    homeFeatured: {
      kicker: "Our Collection",
      title: "Featured Bouquets",
      viewAllLabel: "View All Products",
    },
    occasionsSection: {
      eyebrow: "Shop by Occasion",
      titleBefore: "Find the",
      titleEm: "Perfect",
      titleAfter: "Bloom",
    },
    occasions: OCCASIONS.map((o) => ({ ...o })),
    whySection: {
      eyebrow: "Why Choose Us",
      title: "The Florenza Difference",
      subtitle:
        "Every bouquet tells a story. Here's how we make yours unforgettable.",
    },
    whyFeatures: WHY_FEATURES.map((f) => ({ ...f })),
    trustBadges: DEFAULT_TRUST.map((t) => ({ ...t })),
    testimonialsSection: {
      eyebrow: "Customer Love",
      title: "What Our Customers Say",
    },
    testimonials: TESTIMONIALS.map((t) => ({ ...t })),
    newsletter: {
      emoji: "💌",
      title: "Get Blooming Deals",
      description:
        "Subscribe to our newsletter and get 15% off your first order, plus seasonal offers and floral inspiration.",
      buttonLabel: "Subscribe 🌸",
      footnote: "No spam ever. Unsubscribe anytime.",
    },
    footer: {
      tagline:
        "Crafting moments through the language of flowers since 2019. Hand-arranged, farm-fresh blooms delivered to your door.",
      newsletterEyebrow: "💌 Get 15% off — Subscribe",
      copyrightLine: "Made with 🌸 in India.",
    },
    footerColumns: [
      {
        title: "Shop",
        links: [
          { label: "Roses", href: "/shop" },
          { label: "Mixed Bouquets", href: "/shop" },
          { label: "Seasonal Blooms", href: "/shop" },
          { label: "Premium Collection", href: "/shop" },
          { label: "Sale & Offers", href: "/shop" },
          { label: "Cart", href: "/cart" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About Us", href: "/about" },
          { label: "Blog & Inspiration", href: "/blog" },
          { label: "Careers", href: "/careers" },
          { label: "Press", href: "/press" },
        ],
      },
      {
        title: "Support",
        links: [
          { label: "Track My Order", href: "/track" },
          { label: "FAQs", href: "/faq" },
          { label: "Returns & Refunds", href: "/returns" },
          { label: "Contact Us", href: "/contact" },
          { label: "Admin Panel", href: "/admin", isAdmin: true },
        ],
      },
    ],
    products: FEATURED_PRODUCTS.map((p) => ({ ...p })),
    pricing: {
      currencySymbol: "₹",
      multiplyFromStoredPrice: 83,
    },
    cart: {
      title: "Your Shopping Bag",
      emptyMessage: "Your bag is currently empty. Let's find some beautiful blooms!",
      emptyCta: "Start Shopping",
      subtotalLabel: "Subtotal",
      shippingLabel: "Shipping",
      taxLabel: "Estimated Tax",
      checkoutButton: "Proceed to Checkout",
    },
    about: {
      heroTitle: "Crafting narratives in every bloom",
      heroSubtitle: "Where floral artistry meets personal storytelling.",
      heroImage: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=1600&q=85",
      rootsTitle: "Our roots",
      rootsP1: "Florenza began in a sun-drenched studio, born from the belief that a bouquet is more than an arrangement — it is a vessel for a personal narrative. We saw a world where flowers were treated as commodities, and chose to treat them as characters in a story.",
      rootsP2: "We have grown from a local boutique to a trusted floral studio, but our heart remains in the soil. We curate blooms that speak of devotion, celebration, and the quiet moments in between.",
      rootsImage: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800&q=85",
      stats: [
        { end: 12, suffix: "+", label: "Years of artistry" },
        { end: 8400, suffix: "+", label: "Bouquets crafted" },
        { end: 34, suffix: "", label: "Grower partners" },
      ],
    },
  };
}

export function mergeSiteConfig(base: SiteConfig, patch: Partial<SiteConfig>): SiteConfig {
  return {
    ...base,
    ...patch,
    version: 1,
    design: { ...base.design, ...patch.design },
    brand: { ...base.brand, ...patch.brand },
    homeHero: { ...base.homeHero, ...patch.homeHero },
    shopHero: { ...base.shopHero, ...patch.shopHero },
    shopSidebar: { ...base.shopSidebar, ...patch.shopSidebar },
    homeFeatured: { ...base.homeFeatured, ...patch.homeFeatured },
    occasionsSection: { ...base.occasionsSection, ...patch.occasionsSection },
    whySection: { ...base.whySection, ...patch.whySection },
    testimonialsSection: { ...base.testimonialsSection, ...patch.testimonialsSection },
    newsletter: { ...base.newsletter, ...patch.newsletter },
    footer: { ...base.footer, ...patch.footer },
    pricing: { ...base.pricing, ...patch.pricing },
    cart: { ...base.cart, ...patch.cart },
    about: { ...base.about, ...patch.about },
    navLinks: patch.navLinks ?? base.navLinks,
    occasions: patch.occasions ?? base.occasions,
    whyFeatures: patch.whyFeatures ?? base.whyFeatures,
    trustBadges: patch.trustBadges ?? base.trustBadges,
    testimonials: patch.testimonials ?? base.testimonials,
    footerColumns: patch.footerColumns ?? base.footerColumns,
    products: patch.products ?? base.products,
  };
}
