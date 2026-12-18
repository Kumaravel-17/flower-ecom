"use client";

import { useSearchParams } from "next/navigation";
import { parseSection } from "./_components/AdminShell";
import ContentSection from "./_sections/ContentSection";
import CustomersSection from "./_sections/CustomersSection";
import DashboardSection from "./_sections/DashboardSection";
import OrdersSection from "./_sections/OrdersSection";
import ProductsSection from "./_sections/ProductsSection";

export default function AdminClient() {
  const section = parseSection(useSearchParams().get("section"));

  switch (section) {
    case "orders":
      return <OrdersSection />;
    case "products":
      return <ProductsSection />;
    case "customers":
      return <CustomersSection />;
    case "content":
      return <ContentSection />;
    default:
      return <DashboardSection />;
  }
}
