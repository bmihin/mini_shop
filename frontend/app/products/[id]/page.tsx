import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import AddToCart from "@/components/AddToCart";
import Flash from "@/components/Flash";
import StockLevel from "@/components/StockLevel";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function ProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  const [user, product] = await Promise.all([getUser(), api<Product>(`/products/${encodeURIComponent(id)}`)]);
  if (!product.ok) {
    if (product.status === 404) notFound();
    return <p className="flash error">{product.error}</p>;
  }
  const p = product.data;
  return (
    <>
      <p><Link href="/">← Back to shop</Link></p>
      <Flash searchParams={await searchParams} />
      <div className="card form-wide">
        <span className="muted">{p.category} · SKU {p.sku}</span>
        <h1>{p.name}</h1>
        <p>{p.description}</p>
        <p className="price">{money(p.price_cents)}</p>
        <p><StockLevel quantity={p.quantity} /></p>
        <AddToCart product={p} user={user} returnTo={`/products/${p.id}`} />
      </div>
    </>
  );
}
