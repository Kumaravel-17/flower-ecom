import type { Metadata } from "next";
import ShopClient from "./ShopClient";

export const metadata: Metadata = {
  title: "Shop | Florenza Bloom Studio",
  description: "Browse curated bouquets and seasonal arrangements.",
};

export default function ShopPage() {
  return <ShopClient />;
}
