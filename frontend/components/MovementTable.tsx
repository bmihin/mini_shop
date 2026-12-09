import Link from "next/link";
import { dateTime } from "@/lib/format";
import type { StockMovement } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function MovementTable({ movements, showProduct = true }: { movements: StockMovement[]; showProduct?: boolean }) {
  if (movements.length === 0) return <p className="muted">No stock movements yet.</p>;
  return (
    <table>
      <thead><tr><th>When</th>{showProduct && <th>Product</th>}<th>Type</th><th className="num">Quantity</th><th>Order</th></tr></thead>
      <tbody>
        {movements.map((m) => (
          <tr key={m.id}>
            <td>{dateTime(m.created_at)}</td>
            {showProduct && <td><Link href={`/admin/products/${m.product_id}`}>{m.product_name}</Link></td>}
            <td><StatusBadge status={m.movement_type} /></td>
            <td className="num">{m.movement_type === "receipt" ? "+" : "−"}{m.quantity}</td>
            <td>{m.order_id ? <Link href={`/admin/orders/${m.order_id}`}>#{m.order_id}</Link> : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
