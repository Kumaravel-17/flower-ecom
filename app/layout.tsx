import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./sections/Navbar";
import Footer from "./sections/Footer";
import { SiteConfigProvider } from "./site/SiteConfigProvider";
import SiteThemeBridge from "./site/SiteThemeBridge";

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
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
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
