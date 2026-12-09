import { centsToInput } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

type Props = { action: (formData: FormData) => Promise<void>; categories: Category[]; product?: Product; submitLabel: string };

export default function ProductForm({ action, categories, product, submitLabel }: Props) {
  return (
    <form action={action} className="card form-wide">
      {product && <input type="hidden" name="id" value={product.id} />}
      <label>SKU<input name="sku" defaultValue={product?.sku} required /></label>
      <label>Name<input name="name" defaultValue={product?.name} required /></label>
      <label>Description<textarea name="description" defaultValue={product?.description ?? ""} rows={3} /></label>
      <label>Category
        <select name="category_id" defaultValue={product?.category_id} required>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>Price (USD)<input name="price" inputMode="decimal" defaultValue={product ? centsToInput(product.price_cents) : ""} required /></label>
      {!product && <label>Opening stock<input type="number" name="quantity" min={0} defaultValue={0} /></label>}
      <label className="inline"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Active (visible in the shop)</label>
      <button>{submitLabel}</button>
    </form>
  );
}
