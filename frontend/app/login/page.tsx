import Link from "next/link";
import Flash from "@/components/Flash";
import { login } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  return (
    <div className="card form-card">
      <h1>Log in</h1>
      <Flash searchParams={await searchParams} />
      <form action={login}>
        <label>Email<input type="email" name="email_address" required autoComplete="username" /></label>
        <label>Password<input type="password" name="password" required autoComplete="current-password" /></label>
        <button>Log in</button>
      </form>
      <p className="muted">No account? <Link href="/register">Register</Link></p>
      <p className="muted">Demo: customer@example.com or admin@example.com, password123</p>
    </div>
  );
}
