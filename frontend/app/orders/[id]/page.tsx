import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import type { Order } from "@/lib/types";
import Flash from "@/components/Flash";
import OrderItems from "@/components/OrderItems";
import StatusBadge from "@/components/StatusBadge";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  await requireUser();
  const { id } = await params;
  const result = await api<Order>(`/orders/${encodeURIComponent(id)}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    return <p className="flash error">{result.error}</p>;
  }
  const order = result.data;
  return (
    <>
      <p><Link href="/orders">← My orders</Link></p>
      <h1>Order #{order.id} <StatusBadge status={order.status} /></h1>
      <Flash searchParams={await searchParams} />
      <p className="muted">Placed {dateTime(order.created_at)}</p>
      <OrderItems items={order.items ?? []} total={order.total_cents} />
    </>
  );
}
