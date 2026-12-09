import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { dateTime } from "@/lib/format";
import type { Order } from "@/lib/types";
import Flash from "@/components/Flash";
import OrderItems from "@/components/OrderItems";
import OrderStatusForm from "@/components/OrderStatusForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function AdminOrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const result = await api<Order>(`/admin/orders/${encodeURIComponent(id)}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    return <p className="flash error">{result.error}</p>;
  }
  const order = result.data;
  return (
    <>
      <p><Link href="/admin/orders">← Orders</Link></p>
      <h1>Order #{order.id}</h1>
      <Flash searchParams={await searchParams} />
      <p className="muted">{order.email_address} · placed {dateTime(order.created_at)}</p>
      <div className="toolbar"><OrderStatusForm order={order} returnTo={`/admin/orders/${order.id}`} /></div>
      <OrderItems items={order.items ?? []} total={order.total_cents} />
    </>
  );
}
