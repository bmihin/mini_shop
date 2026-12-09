import { api } from "@/lib/api";
import type { Product, StockMovement } from "@/lib/types";
import Flash from "@/components/Flash";
import MovementTable from "@/components/MovementTable";
import StockForm from "@/components/StockForm";

export default async function StockPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const [products, movements] = await Promise.all([
    api<Product[]>("/admin/products"),
    api<StockMovement[]>("/admin/stock_movements"),
  ]);
  if (!products.ok || !movements.ok) return <p className="flash error">Could not load stock data.</p>;
  return (
    <>
      <h1>Stock</h1>
      <Flash searchParams={await searchParams} />
      <div className="card"><StockForm products={products.data} returnTo="/admin/stock" /></div>
      <h2>Recent movements</h2>
      <MovementTable movements={movements.data} />
    </>
  );
}
