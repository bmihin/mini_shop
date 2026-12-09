import { money } from "@/lib/format";
import type { OrderItem } from "@/lib/types";

export default function OrderItems({ items, total }: { items: OrderItem[]; total: number }) {
  return (
    <table>
      <thead><tr><th>Product</th><th className="num">Unit price</th><th className="num">Qty</th><th className="num">Subtotal</th></tr></thead>
      <tbody>
        {items.map((i) => (
          <tr key={i.product_id}>
            <td>{i.product_name}</td>
            <td className="num">{money(i.unit_price_cents)}</td>
            <td className="num">{i.quantity}</td>
            <td className="num">{money(i.unit_price_cents * i.quantity)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot><tr><th colSpan={3} className="num">Total</th><th className="num">{money(total)}</th></tr></tfoot>
    </table>
  );
}
