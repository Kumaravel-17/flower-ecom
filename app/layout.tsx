import type { Metadata } from "next";
import { DM_Sans, EB_Garamond } from "next/font/google";
import "./globals.css";
import Navbar from "./sections/Navbar";
import Footer from "./sections/Footer";
import { SiteConfigProvider } from "./site/SiteConfigProvider";
import SiteThemeBridge from "./site/SiteThemeBridge";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Petal Story | Artisan Flower Delivery",
  description: "Hand-picked, artisan-arranged fresh flowers delivered to your door. Express love, gratitude, and joy — one bouquet at a time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-['DM_Sans']">
        <SiteConfigProvider>
          <SiteThemeBridge />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </SiteConfigProvider>
      </body>
    </html>
  );
}
