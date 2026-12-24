import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./sections/Navbar";
import Footer from "./sections/Footer";
import { SiteConfigProvider } from "./site/SiteConfigProvider";
import { CartProvider } from "./site/CartProvider";
import SiteThemeBridge from "./site/SiteThemeBridge";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: "Petal Story | Artisan Flower Delivery",
  description: "Hand-picked, artisan-arranged fresh flowers delivered to your door. Express love, gratitude, and joy — one bouquet at a time.",
  openGraph: {
    type: "website",
    title: "Petal Story | Artisan Flower Delivery",
    description: "Hand-picked, artisan-arranged fresh flowers delivered to your door. Express love, gratitude, and joy — one bouquet at a time.",
    images: ["/og-image.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Petal Story | Artisan Flower Delivery",
    description: "Hand-picked, artisan-arranged fresh flowers delivered to your door.",
    images: ["/og-image.svg"],
  },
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
          <CartProvider>
            <SiteThemeBridge />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
