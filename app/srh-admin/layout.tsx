import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminShell from "./_components/AdminShell";

export const metadata: Metadata = {
  title: {
    absolute: "SRH Garlands Admin",
  },
  description: "Private store administration portal.",
  keywords: [],
  openGraph: null,
  twitter: null,
  alternates: {
    canonical: null,
  },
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

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
