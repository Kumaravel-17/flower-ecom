import type {
  Feature,
  NavLink,
  Occasion,
  Product,
  Testimonial,
} from "../data/siteData";

export interface SiteDesign {
  pageBackground: string;
  heroBlush: string;
  primary: string;
  accent: string;
}

export interface SiteBrand {
  logoEmoji: string;
  logoImage: string;
  footerLogoImage: string;
  favicon: string;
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

export interface AtelierStoryHighlight {
  value: string;
  label: string;
}

export interface AtelierStoryStep {
  step: string;
  title: string;
  desc: string;
}

export interface AtelierStoryConfig {
  eyebrow: string;
  titleBefore: string;
  titleItalic: string;
  titleAfter: string;
  paragraph1: string;
  paragraph2: string;
  image: string;
  imageAlt: string;
  badgeValue: string;
  badgeLabel: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  highlights: AtelierStoryHighlight[];
  steps: AtelierStoryStep[];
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

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSectionConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  items: FaqItem[];
}

export interface NewsletterSectionConfig {
  emoji: string;
  title: string;
  description: string;
  buttonLabel: string;
  footnote: string;
}

export interface FooterLegalLink {
  label: string;
  href: string;
}

export interface SiteFooterConfig {
  tagline: string;
  newsletterEyebrow: string;
  copyrightLine: string;
  legalLinks: FooterLegalLink[];
}

export interface CartConfig {
  title: string;
  description: string;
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
  showPrice?: boolean;
}

export interface AboutValueItem {
  icon: string;
  title: string;
  text: string;
}

export interface AboutTeamMember {
  name: string;
  role: string;
  quote: string;
  img: string;
  alt: string;
}

export interface AboutHighlight {
  value: string;
  label: string;
}

export interface AboutConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  stats: { end: number; suffix: string; label: string }[];
  missionEyebrow: string;
  missionTitleBefore: string;
  missionTitleItalic: string;
  missionTitleAfter: string;
  missionP1: string;
  missionP2: string;
  missionSignature: string;
  missionImage: string;
  missionBadgeTitle: string;
  missionBadgeSubtitle: string;
  rootsEyebrow: string;
  rootsTitle: string;
  rootsP1: string;
  rootsP2: string;
  rootsImage: string;
  rootsHighlights: AboutHighlight[];
  valuesEyebrow: string;
  valuesTitle: string;
  values: AboutValueItem[];
  farmEyebrow: string;
  farmTitle: string;
  farmDescription: string;
  farmImage: string;
  teamEyebrow: string;
  teamTitle: string;
  team: AboutTeamMember[];
  ctaEyebrow: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
  ctaSuccessMessage: string;
}

export interface ContactHour {
  day: string;
  time: string;
}

export interface ContactConfig {
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  heroImageAlt: string;
  formTitle: string;
  submitLabel: string;
  sidebarTitle: string;
  addressLabel: string;
  addressLine1: string;
  addressLine2: string;
  phoneLabel: string;
  phone: string;
  hoursLabel: string;
  hours: ContactHour[];
  dispatchEyebrow: string;
  dispatchNote: string;
  footerCtaPrefix: string;
  footerCtaLabel: string;
  footerCtaHref: string;
}

export interface SiteConfig {
  version: 1;
  design: SiteDesign;
  brand: SiteBrand;
  announcement: string;
  navLinks: NavLink[];
  homeHero: HomeHeroConfig;
  atelierStory: AtelierStoryConfig;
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
  faq: FaqSectionConfig;
  newsletter: NewsletterSectionConfig;
  footer: SiteFooterConfig;
  footerColumns: FooterColumnConfig[];
  products: Product[];
  pricing: SitePricing;
  cart: CartConfig;
  about: AboutConfig;
  contact: ContactConfig;
}

/** Empty container hydrated exclusively from the backend API (no hardcoded storefront data). */
export function createEmptySiteConfig(): SiteConfig {
  return {
    version: 1,
    design: {
      pageBackground: "",
      heroBlush: "",
      primary: "",
      accent: "",
    },
    brand: {
      logoEmoji: "",
      logoImage: "",
      footerLogoImage: "",
      favicon: "",
      name: "",
      tagline: "",
    },
    announcement: "",
    navLinks: [],
    homeHero: {
      tagline: "",
      headingLinePrefix: "",
      headingItalicWord: "",
      headingLineMid: "",
      headingHighlightWord: "",
      subheading: "",
      cta: "",
      ctaSecondary: "",
      heroImage: "",
      trust1: "",
      trust2: "",
      trust3: "",
      floatingSpotlightName: "",
      floatingSpotlightPrice: "",
      freeDeliveryTitle: "",
      freeDeliverySubtitle: "",
      ratingLine: "",
      reviewsLine: "",
    },
    atelierStory: {
      eyebrow: "",
      titleBefore: "",
      titleItalic: "",
      titleAfter: "",
      paragraph1: "",
      paragraph2: "",
      image: "",
      imageAlt: "",
      badgeValue: "",
      badgeLabel: "",
      primaryCtaLabel: "",
      primaryCtaHref: "",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
      highlights: [],
      steps: [],
    },
    shopHero: {
      image: "",
      eyebrow: "",
      title: "",
      description: "",
      primaryCta: "",
      secondaryCta: "",
    },
    shopSidebar: {
      careTitle: "",
      careBody: "",
      readMoreLabel: "",
    },
    homeFeatured: {
      kicker: "",
      title: "",
      viewAllLabel: "",
    },
    occasionsSection: {
      eyebrow: "",
      titleBefore: "",
      titleEm: "",
      titleAfter: "",
    },
    occasions: [],
    whySection: {
      eyebrow: "",
      title: "",
      subtitle: "",
    },
    whyFeatures: [],
    trustBadges: [],
    testimonialsSection: {
      eyebrow: "",
      title: "",
    },
    testimonials: [],
    faq: {
      eyebrow: "",
      title: "",
      subtitle: "",
      image: "",
      imageAlt: "",
      items: [],
    },
    newsletter: {
      emoji: "",
      title: "",
      description: "",
      buttonLabel: "",
      footnote: "",
    },
    footer: {
      tagline: "",
      newsletterEyebrow: "",
      copyrightLine: "",
      legalLinks: [],
    },
    footerColumns: [],
    products: [],
    pricing: {
      currencySymbol: "",
      multiplyFromStoredPrice: 1,
      showPrice: true,
    },
    cart: {
      title: "",
      description: "",
      emptyMessage: "",
      emptyCta: "",
      subtotalLabel: "",
      shippingLabel: "",
      taxLabel: "",
      checkoutButton: "",
    },
    about: {
      heroEyebrow: "",
      heroTitle: "",
      heroSubtitle: "",
      heroImage: "",
      stats: [],
      missionEyebrow: "",
      missionTitleBefore: "",
      missionTitleItalic: "",
      missionTitleAfter: "",
      missionP1: "",
      missionP2: "",
      missionSignature: "",
      missionImage: "",
      missionBadgeTitle: "",
      missionBadgeSubtitle: "",
      rootsEyebrow: "",
      rootsTitle: "",
      rootsP1: "",
      rootsP2: "",
      rootsImage: "",
      rootsHighlights: [],
      valuesEyebrow: "",
      valuesTitle: "",
      values: [],
      farmEyebrow: "",
      farmTitle: "",
      farmDescription: "",
      farmImage: "",
      teamEyebrow: "",
      teamTitle: "",
      team: [],
      ctaEyebrow: "",
      ctaTitle: "",
      ctaDescription: "",
      ctaButtonLabel: "",
      ctaSuccessMessage: "",
    },
    contact: {
      eyebrow: "",
      title: "",
      description: "",
      heroImage: "",
      heroImageAlt: "",
      formTitle: "",
      submitLabel: "",
      sidebarTitle: "",
      addressLabel: "",
      addressLine1: "",
      addressLine2: "",
      phoneLabel: "",
      phone: "",
      hoursLabel: "",
      hours: [],
      dispatchEyebrow: "",
      dispatchNote: "",
      footerCtaPrefix: "",
      footerCtaLabel: "",
      footerCtaHref: "",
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
    atelierStory: {
      ...base.atelierStory,
      ...patch.atelierStory,
      highlights: patch.atelierStory?.highlights ?? base.atelierStory.highlights,
      steps: patch.atelierStory?.steps ?? base.atelierStory.steps,
    },
    shopHero: { ...base.shopHero, ...patch.shopHero },
    shopSidebar: { ...base.shopSidebar, ...patch.shopSidebar },
    homeFeatured: { ...base.homeFeatured, ...patch.homeFeatured },
    occasionsSection: { ...base.occasionsSection, ...patch.occasionsSection },
    whySection: { ...base.whySection, ...patch.whySection },
    testimonialsSection: { ...base.testimonialsSection, ...patch.testimonialsSection },
    faq: {
      ...base.faq,
      ...patch.faq,
      items: patch.faq?.items ?? base.faq.items,
    },
    newsletter: { ...base.newsletter, ...patch.newsletter },
    footer: {
      ...base.footer,
      ...patch.footer,
      legalLinks: patch.footer?.legalLinks ?? base.footer.legalLinks,
    },
    pricing: { ...base.pricing, ...patch.pricing },
    cart: { ...base.cart, ...patch.cart },
    about: {
      ...base.about,
      ...patch.about,
      stats: patch.about?.stats ?? base.about.stats,
      rootsHighlights: patch.about?.rootsHighlights ?? base.about.rootsHighlights,
      values: patch.about?.values ?? base.about.values,
      team: patch.about?.team ?? base.about.team,
    },
    contact: {
      ...base.contact,
      ...patch.contact,
      hours: patch.contact?.hours ?? base.contact.hours,
    },
    navLinks: patch.navLinks ?? base.navLinks,
    occasions: patch.occasions ?? base.occasions,
    whyFeatures: patch.whyFeatures ?? base.whyFeatures,
    trustBadges: patch.trustBadges ?? base.trustBadges,
    testimonials: patch.testimonials ?? base.testimonials,
    footerColumns: patch.footerColumns ?? base.footerColumns,
    products: patch.products ?? base.products,
  };
}
