import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, SESSION_COOKIE } from "./api";
import type { User } from "./types";

export const getUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).get(SESSION_COOKIE)) return null;
  const result = await api<{ user: User }>("/session");
  return result.ok ? result.data.user : null;
});

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login?error=" + encodeURIComponent("Please sign in to continue"));
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/?error=" + encodeURIComponent("Administrator access required"));
  return user;
}

export async function setSessionCookie(token: string, expiresAt: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Secure unless explicitly running over plain HTTP (e.g. a local cluster).
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}
