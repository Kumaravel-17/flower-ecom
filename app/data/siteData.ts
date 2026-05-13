export interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge?: string;
  category: string;
  rating: number;
  reviews: number;
  stock?: number;
  sold?: number;
};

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

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Occasions", href: "/occasions" },
  { label: "Subscriptions", href: "/subscriptions" },
  { label: "About", href: "/about" },
];

export const HERO = {
  tagline: "Nature's Finest Blooms",
  heading: "Where Every Petal Tells a",
  highlight: "Story",
  subheading:
    "Hand-picked, artisan-arranged fresh flowers delivered to your door. Express love, gratitude, and joy — one bouquet at a time.",
  cta: "Shop Now",
  ctaSecondary: "Explore Occasions",
};

export const FEATURED_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Rose Bliss Bouquet",
    price: 49.99,
    originalPrice: 64.99,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
    badge: "Bestseller",
    category: "Roses",
    rating: 4.9,
    reviews: 312,
  },
  {
    id: 2,
    name: "Pastel Dream Mix",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=500&h=500&fit=crop&q=80",
    badge: "New",
    category: "Mixed",
    rating: 4.8,
    reviews: 187,
    stock: 30,
    sold: 85,
  },
  {
    id: 3,
    name: "Lavender Grace",
    price: 44.99,
    originalPrice: 54.99,
    image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=500&h=500&fit=crop&q=80",
    badge: "Sale",
    category: "Lavender",
    rating: 4.7,
    reviews: 228,
    stock: 25,
    sold: 94,
  },
  {
    id: 4,
    name: "Sunlit Sunflowers",
    price: 39.99,
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=500&h=500&fit=crop&q=80",
    category: "Sunflowers",
    rating: 4.9,
    reviews: 145,
  },
  {
    id: 5,
    name: "Cherry Blossom Bliss",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500&h=500&fit=crop&q=80",
    badge: "Limited",
    category: "Seasonal",
    rating: 5.0,
    reviews: 89,
  },
  {
    id: 6,
    name: "Ivory Elegance",
    price: 69.99,
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=500&h=500&fit=crop&q=80",
    category: "Premium",
    rating: 4.8,
    reviews: 201,
  },
  {
    id: 7,
    name: "Red Velvet Roses",
    price: 52.99,
    originalPrice: 69.99,
    image: "https://images.unsplash.com/photo-1496062031456-07a8e6d2eb7c?w=500&h=500&fit=crop&q=80",
    badge: "Popular",
    category: "Roses",
    rating: 4.9,
    reviews: 420,
  },
  {
    id: 8,
    name: "Peony Paradise",
    price: 64.99,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
    badge: "New",
    category: "Peonies",
    rating: 4.8,
    reviews: 156,
  },
  {
    id: 9,
    name: "Tulip Delight",
    price: 34.99,
    originalPrice: 44.99,
    image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=500&h=500&fit=crop&q=80",
    badge: "Sale",
    category: "Mixed",
    rating: 4.6,
    reviews: 198,
  },
  {
    id: 10,
    name: "Orchid Whisper",
    price: 79.99,
    image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=500&h=500&fit=crop&q=80",
    category: "Premium",
    rating: 4.9,
    reviews: 267,
  },
  {
    id: 11,
    name: "Garden Fresh Mix",
    price: 42.99,
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=500&h=500&fit=crop&q=80",
    badge: "Bestseller",
    category: "Mixed",
    rating: 4.7,
    reviews: 389,
  },
  {
    id: 12,
    name: "White Lily Purity",
    price: 48.99,
    originalPrice: 59.99,
    image: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500&h=500&fit=crop&q=80",
    badge: "Sale",
    category: "Lilies",
    rating: 4.8,
    reviews: 234,
  },
  {
    id: 13,
    name: "Daisy Sunshine",
    price: 29.99,
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=500&h=500&fit=crop&q=80",
    category: "Sunflowers",
    rating: 4.5,
    reviews: 112,
  },
  {
    id: 14,
    name: "Carnation Charm",
    price: 36.99,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
    badge: "New",
    category: "Mixed",
    rating: 4.6,
    reviews: 87,
  },
  {
    id: 15,
    name: "Golden Autumn",
    price: 56.99,
    originalPrice: 72.99,
    image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=500&h=500&fit=crop&q=80",
    badge: "Limited",
    category: "Seasonal",
    rating: 4.9,
    reviews: 143,
  },
  {
    id: 16,
    name: "Pink Peony Dream",
    price: 61.99,
    image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=500&h=500&fit=crop&q=80",
    category: "Peonies",
    rating: 4.8,
    reviews: 176,
  },
  {
    id: 17,
    name: "Royal Purple",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=500&h=500&fit=crop&q=80",
    category: "Lavender",
    rating: 4.7,
    reviews: 98,
  },
  {
    id: 18,
    name: "Spring Breeze",
    price: 44.99,
    originalPrice: 54.99,
    image: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500&h=500&fit=crop&q=80",
    badge: "Sale",
    category: "Mixed",
    rating: 4.6,
    reviews: 265,
  },
  {
    id: 19,
    name: "Exotic Tropical",
    price: 74.99,
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=500&h=500&fit=crop&q=80",
    badge: "Premium",
    category: "Premium",
    rating: 4.9,
    reviews: 312,
  },
  {
    id: 20,
    name: "Blush Romance",
    price: 49.99,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
    badge: "Popular",
    category: "Roses",
    rating: 4.8,
    reviews: 378,
  },
  {
    id: 21,
    name: "Wildflower Meadow",
    price: 38.99,
    originalPrice: 48.99,
    image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=500&h=500&fit=crop&q=80",
    badge: "Sale",
    category: "Mixed",
    rating: 4.5,
    reviews: 145,
  },
  {
    id: 22,
    name: "Eternal Love",
    price: 89.99,
    image: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=500&h=500&fit=crop&q=80",
    badge: "Luxury",
    category: "Premium",
    rating: 5.0,
    reviews: 198,
  },
  {
    id: 23,
    name: "Citrus Burst",
    price: 41.99,
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=500&h=500&fit=crop&q=80",
    category: "Sunflowers",
    rating: 4.7,
    reviews: 167,
  },
  {
    id: 24,
    name: "Midnight Rose",
    price: 67.99,
    originalPrice: 84.99,
    image: "https://images.unsplash.com/photo-1522383225653-ed111181a951?w=500&h=500&fit=crop&q=80",
    badge: "Limited",
    category: "Roses",
    rating: 4.9,
    reviews: 289,
    stock: 20,
    sold: 150,
  },
];

export const OCCASIONS: Occasion[] = [
  { icon: "💍", label: "Wedding", count: "240+ arrangements" },
  { icon: "🎂", label: "Birthday", count: "180+ arrangements" },
  { icon: "❤️", label: "Romance", count: "120+ arrangements" },
  { icon: "🎁", label: "Gifting", count: "200+ arrangements" },
  { icon: "🕊️", label: "Sympathy", count: "90+ arrangements" },
  { icon: "🎊", label: "Celebration", count: "150+ arrangements" },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Priya Mehta",
    location: "Mumbai",
    text: "The bouquet arrived so fresh and beautifully arranged. My mother was in tears of joy!",
    rating: 5,
    avatar: "PM",
  },
  {
    name: "Anjali Sharma",
    location: "Delhi",
    text: "Ordered for my wedding anniversary — it was absolutely perfect. Will order again for sure.",
    rating: 5,
    avatar: "AS",
  },
  {
    name: "Kavya Nair",
    location: "Bangalore",
    text: "Same-day delivery and the flowers lasted over a week. Incredible quality for the price.",
    rating: 5,
    avatar: "KN",
  },
];

export const WHY_FEATURES: Feature[] = [
  {
    icon: "🌿",
    title: "Farm Fresh",
    desc: "Sourced directly from certified farms — always fresh, always vibrant.",
  },
  {
    icon: "⚡",
    title: "Same-Day Delivery",
    desc: "Order by 2 PM and we deliver the same day across the city.",
  },
  {
    icon: "🎨",
    title: "Artisan Arranged",
    desc: "Every bouquet hand-crafted by our expert floral designers.",
  },
  {
    icon: "💬",
    title: "Personal Messages",
    desc: "Add a heartfelt note — we include it beautifully with every order.",
  },
];

export const FOOTER_LINKS = [
  {
    title: "Shop",
    links: ["Roses", "Mixed Bouquets", "Seasonal", "Premium", "Sale"],
  },
  {
    title: "Company",
    links: ["About Us", "Blog", "Careers", "Press"],
  },
  {
    title: "Support",
    links: ["Track Order", "FAQ", "Returns", "Contact Us"],
  },
];
