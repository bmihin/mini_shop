import Link from "next/link";
import { api } from "@/lib/api";
import { dateTime, money } from "@/lib/format";
import { ORDER_STATUSES, type Order } from "@/lib/types";
import Flash from "@/components/Flash";
import OrderStatusForm from "@/components/OrderStatusForm";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const result = await api<Order[]>(`/admin/orders?${new URLSearchParams(sp.status ? { status: sp.status } : {})}`);
  if (!result.ok) return <p className="flash error">{result.error}</p>;
  return (
    <>
      <h1>Orders</h1>
      <Flash searchParams={sp} />
      <div className="chips">
        <Link href="/admin/orders" className={`chip ${sp.status ? "" : "active"}`}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`chip ${sp.status === s ? "active" : ""}`}>{s}</Link>
        ))}
      </div>
      <table>
        <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th className="num">Total</th><th>Status</th></tr></thead>
        <tbody>
          {result.data.map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`}>#{o.id}</Link></td>
              <td>{o.email_address}</td>
              <td>{dateTime(o.created_at)}</td>
              <td className="num">{money(o.total_cents)}</td>
              <td><OrderStatusForm order={o} returnTo="/admin/orders" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
