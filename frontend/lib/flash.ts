import "server-only";
import { redirect } from "next/navigation";

/** Only allow redirects to paths within this site. */
export function localPath(value: FormDataEntryValue | null, fallback = "/"): string {
  const path = String(value ?? "");
  return /^\/(?![/\\])/.test(path) ? path : fallback;
}

/** Redirects to `path` carrying the outcome as ?error= or ?notice= (rendered by <Flash>). */
export function flash(path: string, kind: "error" | "notice", message: string): never {
  const url = new URL(path, "http://local");
  url.searchParams.set(kind, message);
  redirect(url.pathname + url.search);
}
