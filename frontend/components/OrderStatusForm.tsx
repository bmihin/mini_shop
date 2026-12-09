import { updateOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, type Order } from "@/lib/types";

export default function OrderStatusForm({ order, returnTo }: { order: Order; returnTo: string }) {
  return (
    <form action={updateOrderStatus} className="row-form">
      <input type="hidden" name="id" value={order.id} />
      <input type="hidden" name="return_to" value={returnTo} />
      <select name="status" defaultValue={order.status} aria-label={`Status of order ${order.id}`}>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <button className="secondary">Update</button>
    </form>
  );
}
