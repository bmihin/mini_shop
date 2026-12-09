"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, errorMessage, type ApiResult } from "@/lib/api";
import { flash, localPath } from "@/lib/flash";
import { clearSessionCookie, requireUser, setSessionCookie } from "@/lib/auth";
import type { Order } from "@/lib/types";

// Mutations are Server Actions: Next.js only accepts POSTs whose Origin matches the Host (CSRF protection),
// and the session cookie is SameSite=Lax. Results are reported back through ?error= / ?notice= on a redirect.

type Session = { token: string; expires_at: string };

async function startSession(result: ApiResult<Session>, failurePath: string) {
  if (!result.ok) flash(failurePath, "error", errorMessage(result));
  await setSessionCookie(result.data.token, result.data.expires_at);
  redirect("/");
}

export async function register(formData: FormData) {
  const result = await api<Session>("/users", {
    method: "POST",
    token: null,
    body: { user: { email_address: formData.get("email_address"), password: formData.get("password") } },
  });
  await startSession(result, "/register");
}

export async function login(formData: FormData) {
  const result = await api<Session>("/session", {
    method: "POST",
    token: null,
    body: { session: { email_address: formData.get("email_address"), password: formData.get("password") } },
  });
  await startSession(result, "/login");
}

export async function logout() {
  await api("/session", { method: "DELETE" });
  await clearSessionCookie();
  redirect("/");
}

export async function addToCart(formData: FormData) {
  await requireUser();
  const back = localPath(formData.get("return_to"));
  const result = await api("/cart/items", {
    method: "POST",
    body: { cart_item: { product_id: Number(formData.get("product_id")), quantity: Number(formData.get("quantity") || 1) } },
  });
  if (!result.ok) flash(back, "error", errorMessage(result));
  revalidatePath("/cart");
  flash(back, "notice", "Added to your cart");
}

export async function updateCartItem(formData: FormData) {
  await requireUser();
  const result = await api(`/cart/items/${Number(formData.get("item_id"))}`, {
    method: "PATCH",
    body: { cart_item: { quantity: Number(formData.get("quantity")) } },
  });
  if (!result.ok) flash("/cart", "error", errorMessage(result));
  flash("/cart", "notice", "Cart updated");
}

export async function removeCartItem(formData: FormData) {
  await requireUser();
  await api(`/cart/items/${Number(formData.get("item_id"))}`, { method: "DELETE" });
  flash("/cart", "notice", "Item removed");
}

export async function checkout(formData: FormData) {
  await requireUser();
  const result = await api<Order>("/orders", {
    method: "POST",
    body: { expected_total_cents: Number(formData.get("expected_total_cents")) },
  });
  if (!result.ok) flash("/cart", "error", errorMessage(result));
  flash(`/orders/${result.data.id}`, "notice", "Order placed. Thank you!");
}
