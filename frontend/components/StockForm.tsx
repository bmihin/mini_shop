import { moveStock } from "@/app/admin/actions";
import type { Product } from "@/lib/types";

type Props = { returnTo: string; product?: Product; products?: Product[] };

/** Records a stock receipt or withdrawal for one product (fixed) or a chosen product. */
export default function StockForm({ returnTo, product, products }: Props) {
  return (
    <form action={moveStock} className="row-form">
      <input type="hidden" name="return_to" value={returnTo} />
      {product ? (
        <input type="hidden" name="product_id" value={product.id} />
      ) : (
        <select name="product_id" required aria-label="Product">
          {products?.map((p) => <option key={p.id} value={p.id}>{p.sku} · {p.name} ({p.quantity})</option>)}
        </select>
      )}
      <select name="movement_type" aria-label="Movement type">
        <option value="receipt">Receipt (add stock)</option>
        <option value="withdrawal">Withdrawal (remove stock)</option>
      </select>
      <input type="number" name="quantity" min={1} defaultValue={1} required aria-label="Quantity" />
      <button>Record</button>
    </form>
  );
}
