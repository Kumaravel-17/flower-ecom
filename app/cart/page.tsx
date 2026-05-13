import type { Metadata } from "next";
import CartClient from "./CartClient";

export const metadata: Metadata = {
  title: "Cart | Florenza Bloom Studio",
  description: "Review your bouquet selections and proceed to secure checkout.",
};

export default function CartPage() {
  return <CartClient />;
}
