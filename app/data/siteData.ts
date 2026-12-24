export interface Product {
  id: number | string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  imagePublicId?: string;
  badge?: string;
  category: string;
  rating: number;
  reviews: number;
  stock?: number;
  sold?: number;
  featured?: boolean;
  active?: boolean;
  /** True when loaded from MongoDB API (price is already the display price). */
  fromApi?: boolean;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface Testimonial {
  name: string;
  location: string;
  text: string;
  rating: number;
  avatar: string;
}

export interface Occasion {
  icon: string;
  label: string;
  count: string;
}

export interface Feature {
  icon: string;
  title: string;
  desc: string;
}
