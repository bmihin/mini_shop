import type { Metadata } from "next";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniShop",
  description: "A small e-commerce and inventory prototype",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <nav className="container nav">
            <Link href="/" className="brand">MiniShop</Link>
            <Link href="/">Shop</Link>
            {user && <Link href="/cart">Cart</Link>}
            {user && <Link href="/orders">My orders</Link>}
            {user?.role === "admin" && <Link href="/admin">Admin</Link>}
            <span className="spacer" />
            {user ? (
              <>
                <span className="muted">{user.email_address}</span>
                <form action={logout}><button className="link-button">Log out</button></form>
              </>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/register">Register</Link>
              </>
            )}
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
