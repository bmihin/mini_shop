import Link from "next/link";
import { addToCart } from "@/app/actions";
import type { Product, User } from "@/lib/types";

export default function AddToCart({ product, user, returnTo }: { product: Product; user: User | null; returnTo: string }) {
  if (product.quantity === 0) return <span className="out">Out of stock</span>;
  if (!user) return <Link href="/login">Log in to buy</Link>;
  return (
    <form action={addToCart} className="row-form">
      <input type="hidden" name="product_id" value={product.id} />
      <input type="hidden" name="return_to" value={returnTo} />
      <input type="number" name="quantity" defaultValue={1} min={1} max={product.quantity} aria-label="Quantity" />
      <button>Add to cart</button>
    </form>
  );
}
