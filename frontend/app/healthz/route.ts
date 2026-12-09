// Liveness/readiness probe target for the Next.js container.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok" });
}
