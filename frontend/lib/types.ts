export type User = { id: number; email_address: string; role: "customer" | "admin" };
export type Category = { id: number; name: string };
export type Product = {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  price_cents: number;
  quantity: number;
  active: boolean;
  category_id: number;
  category: string;
};
export type CartItem = {
  id: number;
  product_id: number;
  name: string;
  sku: string;
  unit_price_cents: number;
  quantity: number;
  available: number;
  subtotal_cents: number;
};
export type Cart = { id: number; items: CartItem[]; total_cents: number };
export type OrderStatus = "placed" | "processing" | "shipped" | "completed";
export const ORDER_STATUSES: OrderStatus[] = ["placed", "processing", "shipped", "completed"];
export type OrderItem = { product_id: number; product_name: string; quantity: number; unit_price_cents: number };
export type Order = {
  id: number;
  status: OrderStatus;
  total_cents: number;
  created_at: string;
  email_address?: string;
  items?: OrderItem[];
};
export type StockMovement = {
  id: number;
  product_id: number;
  product_name: string;
  order_id: number | null;
  movement_type: "receipt" | "withdrawal" | "sale";
  quantity: number;
  created_at: string;
};
export type Dashboard = {
  orders_by_status: Record<OrderStatus, number>;
  orders_total: number;
  revenue_cents: number;
  products_total: number;
  inventory_units: number;
  inventory_value_cents: number;
  low_stock: { id: number; sku: string; name: string; quantity: number }[];
  low_stock_threshold: number;
};
