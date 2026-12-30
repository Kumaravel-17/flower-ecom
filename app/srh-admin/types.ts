export type OrderItem = {
  productId: number | string;
  productName: string;
  quantity: number;
  price: number;
  image?: string;
  size?: string;
};

export type MockOrder = {
  id: string;
  _id?: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  giftNote?: string;
  items: string; // Summary string for list view
  lineItems: OrderItem[];
  subtotal?: number;
  shipping?: number;
  tax?: number;
  total: number;
  status: string;
  date: string;
  time: string;
  type: "Online" | "Manual" | "Enquiry";
};

export type MockCustomer = {
  id: string;
  name: string;
  email: string;
  city: string;
  orders: number;
};
