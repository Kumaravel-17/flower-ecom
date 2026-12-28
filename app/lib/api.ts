import type { NavLink, Product } from "../data/siteData";
import type { SiteConfig, SitePricing } from "../site/siteConfig";

export type ContentSectionName =
  | "brand"
  | "navigation"
  | "home"
  | "occasions"
  | "trust"
  | "testimonials"
  | "shop"
  | "cart"
  | "about"
  | "contact"
  | "footer";

export const CONTENT_SECTIONS: ContentSectionName[] = [
  "brand",
  "navigation",
  "home",
  "occasions",
  "trust",
  "testimonials",
  "shop",
  "cart",
  "about",
  "contact",
  "footer",
];

export type ContentSectionsMap = Record<ContentSectionName, Record<string, unknown>>;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface ApiProduct {
  _id: string;
  name: string;
  type: string;
  price: number;
  oldPrice?: number | null;
  image?: string;
  imagePublicId?: string;
  badge?: string;
  stock?: number;
  sold?: number;
  rating?: number;
  reviews?: number;
  featured?: boolean;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPayload {
  name: string;
  type: string;
  price: number;
  oldPrice?: number | null;
  image?: string;
  imagePublicId?: string;
  badge?: string;
  stock?: number;
  sold?: number;
  rating?: number;
  reviews?: number;
  featured?: boolean;
  active?: boolean;
}

export interface ProductQuery {
  search?: string;
  types?: string[];
  min?: string | number;
  max?: string | number;
  sort?: "featured" | "newest" | "price_asc" | "price_desc" | "name";
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  success: boolean;
  data: ApiProduct[];
  total: number;
  page: number;
  pages: number;
  types: string[];
}

export interface UploadResponse {
  success: boolean;
  url: string;
  publicId: string;
  data: {
    _id: string;
    url: string;
    publicId: string;
    originalName: string;
    mimeType: string;
    bytes: number;
    width: number;
    height: number;
    createdAt: string;
  };
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  const headers = new Headers(init.headers);
  if (!isFormData && init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const errors = Array.isArray(data?.errors) ? data.errors.join(", ") : null;
    const message =
      (typeof data?.message === "string" && data.message) ||
      errors ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

/* ─── Auth ───────────────────────────────────────────────────────────────── */

export const authApi = {
  me: () => request<{ user: AuthUser }>("/api/auth/me"),
  login: (email: string, password: string) =>
    request<{ message: string; user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<{ message: string; user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  logout: () =>
    request<{ message: string }>("/api/auth/logout", {
      method: "POST",
    }),
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) =>
    request<{ message: string; user: AuthUser }>("/api/auth/change-password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    }),
};

/* ─── Content ────────────────────────────────────────────────────────────── */

export const contentApi = {
  getPublished: () =>
    request<{ success: boolean; data: ContentSectionsMap; publishedAt: string | null }>("/api/content"),
  getDraft: () =>
    request<{ success: boolean; data: ContentSectionsMap; publishedAt: string | null }>("/api/admin/content"),
  updateSection: (section: ContentSectionName, body: Record<string, unknown>) =>
    request<{ success: boolean; data: ContentSectionsMap }>(`/api/admin/content/${section}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  replaceDraft: (body: Partial<ContentSectionsMap>) =>
    request<{ success: boolean; data: ContentSectionsMap }>("/api/admin/content", {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  publish: () =>
    request<{ success: boolean; data: ContentSectionsMap; publishedAt: string | null }>(
      "/api/admin/content/publish",
      { method: "POST" }
    ),
};

/* ─── Products ───────────────────────────────────────────────────────────── */

export const productsApi = {
  list: (query: ProductQuery = {}) => {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.types?.length) params.set("types", query.types.join(","));
    if (query.min !== undefined && query.min !== "") params.set("min", String(query.min));
    if (query.max !== undefined && query.max !== "") params.set("max", String(query.max));
    if (query.sort) params.set("sort", query.sort);
    if (query.featured) params.set("featured", "true");
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    const qs = params.toString();
    return request<ProductListResponse>(`/api/products${qs ? `?${qs}` : ""}`);
  },
  getById: (id: string) => request<{ success: boolean; data: ApiProduct }>(`/api/products/${id}`),
  adminList: () => request<{ success: boolean; data: ApiProduct[] }>("/api/admin/products"),
  create: (payload: ProductPayload) =>
    request<{ success: boolean; data: ApiProduct }>("/api/admin/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<ProductPayload>) =>
    request<{ success: boolean; data: ApiProduct }>(`/api/admin/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    request<{ success: boolean }>(`/api/admin/products/${id}`, {
      method: "DELETE",
    }),
  removeAll: () =>
    request<{ success: boolean; deletedCount: number }>("/api/admin/products", {
      method: "DELETE",
    }),
};

/* ─── Orders (booking flow) ──────────────────────────────────────────────── */

export interface OrderLineItemPayload {
  productId?: string;
  productName: string;
  image?: string;
  size?: string;
  quantity: number;
  price: number;
}

export interface ApiOrder {
  _id: string;
  orderNumber: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  giftNote: string;
  items: string;
  lineItems: OrderLineItemPayload[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: string;
  type: "Online" | "Manual" | "Enquiry";
  date: string;
  time: string;
  createdAt?: string;
}

export interface CreateOrderPayload {
  customer: string;
  email?: string;
  phone?: string;
  address?: string;
  giftNote?: string;
  lineItems: OrderLineItemPayload[];
  shipping?: number;
  tax?: number;
  status?: string;
  type?: "Online" | "Manual" | "Enquiry";
  date?: string;
  time?: string;
}

export const ordersApi = {
  create: (payload: CreateOrderPayload) =>
    request<{ success: boolean; data: ApiOrder }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  adminList: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== "All") qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString();
    return request<{ success: boolean; data: ApiOrder[] }>(
      `/api/admin/orders${suffix ? `?${suffix}` : ""}`
    );
  },
  getById: (id: string) =>
    request<{ success: boolean; data: ApiOrder }>(`/api/admin/orders/${encodeURIComponent(id)}`),
  update: (id: string, payload: Partial<CreateOrderPayload>) =>
    request<{ success: boolean; data: ApiOrder }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    request<{ success: boolean }>(`/api/admin/orders/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  removeAll: () =>
    request<{ success: boolean; deletedCount: number }>("/api/admin/orders", {
      method: "DELETE",
    }),
};

/* ─── Contact enquiry ────────────────────────────────────────────────────── */

export interface ContactEnquiryPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export type EnquiryStatus = "New" | "Read" | "Replied";

export interface ApiContactEnquiry {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt?: string;
}

export const contactApi = {
  send: (payload: ContactEnquiryPayload) =>
    request<{ success: boolean; message: string; data?: ApiContactEnquiry }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const enquiriesApi = {
  adminList: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== "All") qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString();
    return request<{ success: boolean; data: ApiContactEnquiry[] }>(
      `/api/admin/enquiries${suffix ? `?${suffix}` : ""}`
    );
  },
  updateStatus: (id: string, status: EnquiryStatus) =>
    request<{ success: boolean; data: ApiContactEnquiry }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  remove: (id: string) =>
    request<{ success: boolean }>(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

/* ─── Uploads (Cloudinary + DB) ──────────────────────────────────────────── */

export const uploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return request<UploadResponse>("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
  },
  listUploads: () => request<{ success: boolean; data: UploadResponse["data"][] }>("/api/admin/uploads"),
  deleteUpload: (id: string) =>
    request<{ success: boolean }>(`/api/admin/uploads/${id}`, { method: "DELETE" }),
};

/* ─── Adapters ───────────────────────────────────────────────────────────── */

const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

export function apiProductToFrontend(p: ApiProduct): Product {
  return {
    id: p._id,
    name: p.name,
    price: p.price,
    originalPrice: p.oldPrice ?? undefined,
    image: p.image || "",
    imagePublicId: p.imagePublicId || "",
    badge: p.badge || undefined,
    category: p.type,
    rating: p.rating ?? 4.8,
    reviews: p.reviews ?? 0,
    stock: p.stock ?? 0,
    sold: p.sold ?? 0,
    featured: Boolean(p.featured),
    active: p.active !== false,
    fromApi: true,
  };
}

export function resolveDisplayPrice(p: Pick<Product, "price" | "fromApi">, pricing: SitePricing): number {
  return p.fromApi ? Math.round(p.price) : Math.round(p.price * (pricing.multiplyFromStoredPrice || 1));
}

export function resolveDisplayOriginalPrice(
  p: Pick<Product, "originalPrice" | "fromApi">,
  pricing: SitePricing
): number | null {
  if (!p.originalPrice) return null;
  return p.fromApi
    ? Math.round(p.originalPrice)
    : Math.round(p.originalPrice * (pricing.multiplyFromStoredPrice || 1));
}

export function sectionPayloadFromConfig(section: ContentSectionName, config: SiteConfig): Record<string, unknown> {
  switch (section) {
    case "brand":
      return {
        brand: config.brand,
        announcement: config.announcement,
        design: config.design,
        pricing: config.pricing,
      };
    case "navigation":
      return {
        announcement: config.announcement,
        links: config.navLinks,
      };
    case "home":
      return {
        homeHero: config.homeHero,
        atelierStory: config.atelierStory,
        homeFeatured: config.homeFeatured,
        faq: config.faq,
        newsletter: config.newsletter,
      };
    case "occasions":
      return {
        occasionsSection: config.occasionsSection,
        occasions: config.occasions,
      };
    case "trust":
      return {
        whySection: config.whySection,
        whyFeatures: config.whyFeatures,
        trustBadges: config.trustBadges,
      };
    case "testimonials":
      return {
        testimonialsSection: config.testimonialsSection,
        testimonials: config.testimonials,
      };
    case "shop":
      return {
        shopHero: config.shopHero,
        shopSidebar: config.shopSidebar,
      };
    case "cart":
      return { ...config.cart };
    case "about":
      return { ...config.about };
    case "contact":
      return { ...config.contact };
    case "footer":
      return {
        footer: config.footer,
        footerColumns: config.footerColumns,
      };
  }
}

export function configToSections(config: SiteConfig): ContentSectionsMap {
  return Object.fromEntries(
    CONTENT_SECTIONS.map((s) => [s, sectionPayloadFromConfig(s, config)])
  ) as ContentSectionsMap;
}

export function sectionsToConfigPatch(sections: Partial<ContentSectionsMap> | null | undefined): Partial<SiteConfig> {
  if (!isObj(sections)) return {};
  const patch: Partial<SiteConfig> = {};

  if (isObj(sections.brand)) {
    const b = sections.brand;
    if (isObj(b.brand)) patch.brand = b.brand as unknown as SiteConfig["brand"];
    if (typeof b.announcement === "string") patch.announcement = b.announcement;
    if (isObj(b.design)) patch.design = b.design as unknown as SiteConfig["design"];
    if (isObj(b.pricing)) patch.pricing = b.pricing as unknown as SiteConfig["pricing"];
  }

  if (isObj(sections.navigation)) {
    const n = sections.navigation;
    if (typeof n.announcement === "string") patch.announcement = n.announcement;
    if (Array.isArray(n.links)) patch.navLinks = n.links as NavLink[];
    else if (Array.isArray(n.navLinks)) patch.navLinks = n.navLinks as NavLink[];
  }

  if (isObj(sections.home)) {
    const h = sections.home;
    if (isObj(h.homeHero)) patch.homeHero = h.homeHero as unknown as SiteConfig["homeHero"];
    if (isObj(h.atelierStory)) patch.atelierStory = h.atelierStory as unknown as SiteConfig["atelierStory"];
    if (isObj(h.homeFeatured)) patch.homeFeatured = h.homeFeatured as unknown as SiteConfig["homeFeatured"];
    if (isObj(h.faq)) patch.faq = h.faq as unknown as SiteConfig["faq"];
    if (isObj(h.newsletter)) patch.newsletter = h.newsletter as unknown as SiteConfig["newsletter"];
  }

  if (isObj(sections.occasions)) {
    const o = sections.occasions;
    if (isObj(o.occasionsSection)) patch.occasionsSection = o.occasionsSection as unknown as SiteConfig["occasionsSection"];
    if (Array.isArray(o.occasions)) patch.occasions = o.occasions as SiteConfig["occasions"];
  }

  if (isObj(sections.trust)) {
    const t = sections.trust;
    if (isObj(t.whySection)) patch.whySection = t.whySection as unknown as SiteConfig["whySection"];
    if (Array.isArray(t.whyFeatures)) patch.whyFeatures = t.whyFeatures as SiteConfig["whyFeatures"];
    if (Array.isArray(t.trustBadges)) patch.trustBadges = t.trustBadges as SiteConfig["trustBadges"];
  }

  if (isObj(sections.testimonials)) {
    const tm = sections.testimonials;
    if (isObj(tm.testimonialsSection)) {
      patch.testimonialsSection = tm.testimonialsSection as unknown as SiteConfig["testimonialsSection"];
    }
    if (Array.isArray(tm.testimonials)) patch.testimonials = tm.testimonials as SiteConfig["testimonials"];
  }

  if (isObj(sections.shop)) {
    const s = sections.shop;
    if (isObj(s.shopHero)) patch.shopHero = s.shopHero as unknown as SiteConfig["shopHero"];
    if (isObj(s.shopSidebar)) patch.shopSidebar = s.shopSidebar as unknown as SiteConfig["shopSidebar"];
  }

  if (isObj(sections.cart) && Object.keys(sections.cart).length > 0) {
    patch.cart = sections.cart as unknown as SiteConfig["cart"];
  }

  if (isObj(sections.about) && Object.keys(sections.about).length > 0) {
    patch.about = sections.about as unknown as SiteConfig["about"];
  }

  if (isObj(sections.contact) && Object.keys(sections.contact).length > 0) {
    patch.contact = sections.contact as unknown as SiteConfig["contact"];
  }

  if (isObj(sections.footer)) {
    const f = sections.footer;
    if (isObj(f.footer)) patch.footer = f.footer as unknown as SiteConfig["footer"];
    if (Array.isArray(f.footerColumns)) patch.footerColumns = f.footerColumns as SiteConfig["footerColumns"];
  }

  return patch;
}
