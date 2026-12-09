export default function StockLevel({ quantity }: { quantity: number }) {
  if (quantity === 0) return <span className="out">Out of stock</span>;
  if (quantity < 5) return <span className="low">Only {quantity} left</span>;
  return <span className="in">In stock</span>;
}
