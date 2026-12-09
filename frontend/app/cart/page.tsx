import Link from "next/link";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/format";
import type { Cart } from "@/lib/types";
import Flash from "@/components/Flash";
import { checkout, removeCartItem, updateCartItem } from "../actions";

export default async function CartPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const result = await api<Cart>("/cart");
  if (!result.ok) return <p className="flash error">{result.error}</p>;
  const cart = result.data;

  return (
    <>
      <h1>Your cart</h1>
      <Flash searchParams={sp} />
      {cart.items.length === 0 ? (
        <p>Your cart is empty. <Link href="/">Browse the shop</Link></p>
      ) : (
        <>
          <table>
            <thead>
              <tr><th>Product</th><th className="num">Price</th><th>Quantity</th><th className="num">Subtotal</th><th /></tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/products/${item.product_id}`}>{item.name}</Link>
                    {item.available < item.quantity && <div className="out">Only {item.available} available</div>}
                  </td>
                  <td className="num">{money(item.unit_price_cents)}</td>
                  <td>
                    <form action={updateCartItem} className="row-form">
                      <input type="hidden" name="item_id" value={item.id} />
                      <input type="number" name="quantity" defaultValue={item.quantity} min={1} aria-label={`Quantity for ${item.name}`} />
                      <button className="secondary">Update</button>
                    </form>
                  </td>
                  <td className="num">{money(item.subtotal_cents)}</td>
                  <td>
                    <form action={removeCartItem}>
                      <input type="hidden" name="item_id" value={item.id} />
                      <button className="danger">Remove</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><th colSpan={3} className="num">Total</th><th className="num">{money(cart.total_cents)}</th><th /></tr>
            </tfoot>
          </table>
          <form action={checkout} className="toolbar">
            <input type="hidden" name="expected_total_cents" value={cart.total_cents} />
            <button>Place order (simulated payment)</button>
          </form>
        </>
      )}
    </>
  );
}
