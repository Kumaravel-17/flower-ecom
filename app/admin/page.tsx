import type { Metadata } from "next";
import AdminClient from "./AdminClient";

export const metadata: Metadata = {
  title: "Admin | Florenza Bloom Studio",
  description: "Manage storefront content and products (this browser only).",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminClient />;
}
