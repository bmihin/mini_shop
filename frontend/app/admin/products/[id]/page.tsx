import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import type { Category, Product, StockMovement } from "@/lib/types";
import Flash from "@/components/Flash";
import MovementTable from "@/components/MovementTable";
import ProductForm from "@/components/ProductForm";
import StockForm from "@/components/StockForm";
import { updateProduct } from "../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function EditProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  const [product, categories, movements] = await Promise.all([
    api<Product>(`/admin/products/${encodeURIComponent(id)}`),
    api<Category[]>("/admin/categories"),
    api<StockMovement[]>(`/admin/stock_movements?product_id=${encodeURIComponent(id)}`),
  ]);
  if (!product.ok) {
    if (product.status === 404) notFound();
    return <p className="flash error">{product.error}</p>;
  }
  if (!categories.ok || !movements.ok) return <p className="flash error">Could not load product data.</p>;
  const p = product.data;

  return (
    <>
      <p><Link href="/admin/products">← Products</Link></p>
      <h1>{p.name}</h1>
      <Flash searchParams={await searchParams} />
      <div className="cols">
        <section>
          <h2>Details</h2>
          <ProductForm action={updateProduct} categories={categories.data} product={p} submitLabel="Save changes" />
        </section>
        <section>
          <h2>Stock: {p.quantity} units</h2>
          <div className="card"><StockForm product={p} returnTo={`/admin/products/${p.id}`} /></div>
          <h2>Movement history</h2>
          <MovementTable movements={movements.data} showProduct={false} />
        </section>
      </div>
    </>
  );
}
