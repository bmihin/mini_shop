import Link from "next/link";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dateTime, money } from "@/lib/format";
import type { Order } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";

export default async function OrdersPage() {
  await requireUser();
  const result = await api<Order[]>("/orders");
  if (!result.ok) return <p className="flash error">{result.error}</p>;

  return (
    <>
      <h1>My orders</h1>
      {result.data.length === 0 ? (
        <p>You have not placed any orders yet. <Link href="/">Browse the shop</Link></p>
      ) : (
        <table>
          <thead><tr><th>Order</th><th>Placed</th><th>Status</th><th className="num">Total</th></tr></thead>
          <tbody>
            {result.data.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/orders/${o.id}`}>#{o.id}</Link></td>
                <td>{dateTime(o.created_at)}</td>
                <td><StatusBadge status={o.status} /></td>
                <td className="num">{money(o.total_cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
