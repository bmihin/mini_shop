"use server";

import { api, errorMessage } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { flash, localPath } from "@/lib/flash";
import { parseCents } from "@/lib/format";
import type { Product } from "@/lib/types";

// Every action re-checks the role (actions are public POST endpoints); Rails enforces it independently.

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const result = await api("/admin/categories", { method: "POST", body: { category: { name: formData.get("name") } } });
  if (!result.ok) flash("/admin/categories", "error", errorMessage(result));
  flash("/admin/categories", "notice", "Category created");
}

export async function renameCategory(formData: FormData) {
  await requireAdmin();
  const result = await api(`/admin/categories/${Number(formData.get("id"))}`, {
    method: "PATCH",
    body: { category: { name: formData.get("name") } },
  });
  if (!result.ok) flash("/admin/categories", "error", errorMessage(result));
  flash("/admin/categories", "notice", "Category updated");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const result = await api(`/admin/categories/${Number(formData.get("id"))}`, { method: "DELETE" });
  if (!result.ok) flash("/admin/categories", "error", errorMessage(result));
  flash("/admin/categories", "notice", "Category deleted");
}

function productBody(formData: FormData, back: string, withQuantity: boolean) {
  const price = parseCents(formData.get("price"));
  if (price === null) flash(back, "error", "Price must be a number with at most two decimals");
  return {
    product: {
      category_id: Number(formData.get("category_id")),
      sku: formData.get("sku"),
      name: formData.get("name"),
      description: formData.get("description"),
      price_cents: price,
      active: formData.get("active") === "on",
      ...(withQuantity && { quantity: Number(formData.get("quantity") || 0) }),
    },
  };
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const result = await api<Product>("/admin/products", { method: "POST", body: productBody(formData, "/admin/products/new", true) });
  if (!result.ok) flash("/admin/products/new", "error", errorMessage(result));
  flash("/admin/products", "notice", "Product created");
}

export async function updateProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const back = `/admin/products/${id}`;
  const result = await api(`/admin/products/${id}`, { method: "PATCH", body: productBody(formData, back, false) });
  if (!result.ok) flash(back, "error", errorMessage(result));
  flash(back, "notice", "Product saved");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const result = await api<Product | null>(`/admin/products/${Number(formData.get("id"))}`, { method: "DELETE" });
  if (!result.ok) flash("/admin/products", "error", errorMessage(result));
  flash("/admin/products", "notice", result.ok && result.data ? "Product has history and was deactivated instead" : "Product deleted");
}

export async function moveStock(formData: FormData) {
  await requireAdmin();
  const back = localPath(formData.get("return_to"), "/admin/stock");
  const result = await api("/admin/stock_movements", {
    method: "POST",
    body: {
      stock_movement: {
        product_id: Number(formData.get("product_id")),
        movement_type: formData.get("movement_type"),
        quantity: Number(formData.get("quantity")),
      },
    },
  });
  if (!result.ok) flash(back, "error", errorMessage(result));
  flash(back, "notice", "Stock updated");
}

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const back = localPath(formData.get("return_to"), "/admin/orders");
  const result = await api(`/admin/orders/${Number(formData.get("id"))}`, {
    method: "PATCH",
    body: { order: { status: formData.get("status") } },
  });
  if (!result.ok) flash(back, "error", errorMessage(result));
  flash(back, "notice", "Order status updated");
}
