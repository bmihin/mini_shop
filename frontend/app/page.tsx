import Link from "next/link";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { money } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import AddToCart from "@/components/AddToCart";
import Flash from "@/components/Flash";
import StockLevel from "@/components/StockLevel";

type SearchParams = Promise<{ q?: string; category?: string; error?: string; notice?: string }>;

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  if (sp.q) query.set("q", sp.q);
  if (sp.category) query.set("category_id", sp.category);

  const [user, categories, products] = await Promise.all([
    getUser(),
    api<Category[]>("/categories"),
    api<Product[]>(`/products?${query}`),
  ]);
  const chip = (id?: number) => {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (id) params.set("category", String(id));
    return `/?${params}`;
  };
  const returnTo = `/?${new URLSearchParams(Object.entries({ q: sp.q, category: sp.category }).filter(([, v]) => v) as [string, string][])}`;

  return (
    <>
      <h1>Shop</h1>
      <Flash searchParams={sp} />
      <form className="toolbar" action="/">
        <input type="search" name="q" defaultValue={sp.q} placeholder="Search products or SKU" aria-label="Search" />
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        <button>Search</button>
      </form>
      {categories.ok && (
        <div className="chips">
          <Link href={chip()} className={`chip ${sp.category ? "" : "active"}`}>All</Link>
          {categories.data.map((c) => (
            <Link key={c.id} href={chip(c.id)} className={`chip ${sp.category === String(c.id) ? "active" : ""}`}>{c.name}</Link>
          ))}
        </div>
      )}
      {!products.ok ? (
        <p className="flash error">{products.error}</p>
      ) : products.data.length === 0 ? (
        <p className="muted">No products match your search.</p>
      ) : (
        <div className="grid">
          {products.data.map((p) => (
            <article key={p.id} className="card product-card">
              <span className="muted">{p.category}</span>
              <h3><Link href={`/products/${p.id}`}>{p.name}</Link></h3>
              <span className="price">{money(p.price_cents)}</span>
              <StockLevel quantity={p.quantity} />
              <AddToCart product={p} user={user} returnTo={returnTo} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
