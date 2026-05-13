export type OrderItem = {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
};

export type MockOrder = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  items: string; // Summary string for list view
  lineItems: OrderItem[];
  total: number;
  status: string;
  date: string;
  time: string;
  type: "Manual" | "Enquiry";
};

export type MockCustomer = {
  id: string;
  name: string;
  email: string;
  city: string;
  orders: number;
};
