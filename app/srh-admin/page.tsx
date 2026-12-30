import type { Metadata } from "next";
import { Suspense } from "react";
import AdminClient from "./AdminClient";

export const metadata: Metadata = {
  title: {
    absolute: "SRH Garlands Admin",
  },
  description: "Private store administration portal.",
  keywords: [],
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminClient />
    </Suspense>
  );
}
