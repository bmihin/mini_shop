import Link from "next/link";
import Flash from "@/components/Flash";
import { register } from "../actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  return (
    <div className="card form-card">
      <h1>Create an account</h1>
      <Flash searchParams={await searchParams} />
      <form action={register}>
        <label>Email<input type="email" name="email_address" required autoComplete="username" /></label>
        <label>Password (min. 8 characters)<input type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
        <button>Register</button>
      </form>
      <p className="muted">Already registered? <Link href="/login">Log in</Link></p>
    </div>
  );
}
