import Link from "next/link";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import Flash from "@/components/Flash";
import ProductForm from "@/components/ProductForm";
import { createProduct } from "../../actions";

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const categories = await api<Category[]>("/admin/categories");
  if (!categories.ok) return <p className="flash error">{categories.error}</p>;
  return (
    <>
      <p><Link href="/admin/products">← Products</Link></p>
      <h1>New product</h1>
      <Flash searchParams={await searchParams} />
      {categories.data.length === 0
        ? <p>Create a <Link href="/admin/categories">category</Link> first.</p>
        : <ProductForm action={createProduct} categories={categories.data} submitLabel="Create product" />}
    </>
  );
}
