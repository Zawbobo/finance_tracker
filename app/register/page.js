"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not register.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <main className="auth-page">
      <form className="panel auth-form" onSubmit={submit}>
        <h1>Create account</h1>
        <label>
          Username
          <input onChange={(event) => setForm({ ...form, username: event.target.value })} value={form.username} />
        </label>
        <label>
          Password
          <input onChange={(event) => setForm({ ...form, password: event.target.value })} type="password" value={form.password} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Register</button>
        <p className="muted">
          Already registered? <Link href="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
