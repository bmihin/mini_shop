import Link from "next/link";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import Flash from "@/components/Flash";
import { deleteProduct } from "../actions";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const result = await api<Product[]>(`/admin/products?${new URLSearchParams(sp.q ? { q: sp.q } : {})}`);
  if (!result.ok) return <p className="flash error">{result.error}</p>;
  return (
    <>
      <h1>Products</h1>
      <Flash searchParams={sp} />
      <div className="toolbar">
        <form action="/admin/products" className="row-form">
          <input type="search" name="q" defaultValue={sp.q} placeholder="Search name or SKU" aria-label="Search" />
          <button className="secondary">Search</button>
        </form>
        <Link href="/admin/products/new" className="button">New product</Link>
      </div>
      <table>
        <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th className="num">Price</th><th className="num">Stock</th><th>Status</th><th /></tr></thead>
        <tbody>
          {result.data.map((p) => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td><Link href={`/admin/products/${p.id}`}>{p.name}</Link></td>
              <td>{p.category}</td>
              <td className="num">{money(p.price_cents)}</td>
              <td className={`num ${p.quantity === 0 ? "out" : p.quantity < 5 ? "low" : ""}`}>{p.quantity}</td>
              <td>{p.active ? "Active" : <span className="badge badge-inactive">Inactive</span>}</td>
              <td>
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="danger">Delete</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
