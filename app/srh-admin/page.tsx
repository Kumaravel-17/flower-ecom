import type { Metadata } from "next";
import { Suspense } from "react";
import AdminClient from "./AdminClient";

export const metadata: Metadata = {
  title: "Admin | Florenza Bloom Studio",
  description: "Manage orders, products, customers and storefront content (this browser only).",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminClient />
    </Suspense>
  );
}
