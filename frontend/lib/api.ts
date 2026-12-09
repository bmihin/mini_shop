import "server-only";
import { cookies, headers } from "next/headers";

export const SESSION_COOKIE = "minishop_session";
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3001";

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; details?: Record<string, string[]> };

type Options = { method?: string; body?: unknown; token?: string | null };

/** Server-side call to the Rails API. The session token comes from the HttpOnly cookie and never reaches the browser. */
export async function api<T>(path: string, { method = "GET", body, token }: Options = {}): Promise<ApiResult<T>> {
  const bearer = token === undefined ? (await cookies()).get(SESSION_COOKIE)?.value : token;
  // Pass the browser's address on so Rails rate limits per client, not per BFF server.
  const forwardedFor = (await headers()).get("x-forwarded-for");
  try {
    const response = await fetch(new URL(`/api/v1${path}`, BACKEND_URL), {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(bearer && { Authorization: `Bearer ${bearer}` }),
        ...(forwardedFor && { "X-Forwarded-For": forwardedFor }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const json = response.status === 204 ? null : await response.json().catch(() => null);
    if (response.ok) return { ok: true, status: response.status, data: json as T };
    return { ok: false, status: response.status, error: json?.error ?? `Request failed (${response.status})`, details: json?.details };
  } catch {
    return { ok: false, status: 503, error: "The shop backend is unavailable. Please try again." };
  }
}

/** Human-readable message for a failed result, including field errors. */
export function errorMessage(result: Extract<ApiResult<unknown>, { ok: false }>): string {
  const fields = Object.entries(result.details ?? {}).map(([field, messages]) => `${field.replaceAll("_", " ")} ${messages.join(", ")}`);
  return fields.length ? `${result.error}: ${fields.join("; ")}` : result.error;
}
