import Link from "next/link";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import { ORDER_STATUSES, type Dashboard } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";

export default async function DashboardPage() {
  const result = await api<Dashboard>("/admin/dashboard");
  if (!result.ok) return <p className="flash error">{result.error}</p>;
  const d = result.data;
  const stat = (label: string, value: string | number) => (
    <div className="card stat"><div className="muted">{label}</div><div className="value">{value}</div></div>
  );

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {stat("Orders", d.orders_total)}
        {stat("Revenue", money(d.revenue_cents))}
        {stat("Products", d.products_total)}
        {stat("Units in stock", d.inventory_units)}
        {stat("Inventory value", money(d.inventory_value_cents))}
      </div>
      <div className="cols">
        <section>
          <h2>Orders by status</h2>
          <table>
            <tbody>
              {ORDER_STATUSES.map((s) => (
                <tr key={s}><td><StatusBadge status={s} /></td><td className="num">{d.orders_by_status[s]}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2>Low stock (under {d.low_stock_threshold})</h2>
          {d.low_stock.length === 0 ? <p className="muted">Nothing is running low.</p> : (
            <table>
              <tbody>
                {d.low_stock.map((p) => (
                  <tr key={p.id}>
                    <td><Link href={`/admin/products/${p.id}`}>{p.name}</Link> <span className="muted">{p.sku}</span></td>
                    <td className={`num ${p.quantity === 0 ? "out" : "low"}`}>{p.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
