import Link from "next/link";

export default function Home() {
  return (
    <main className="page narrow">
      <section className="panel intro-panel">
        <h1>Finance Tracker</h1>
        <p>Keep simple records of your income, expenses, budgets, and spending categories.</p>
        <div className="actions">
          <Link className="button" href="/login">
            Login
          </Link>
          <Link className="button secondary" href="/register">
            Register
          </Link>
        </div>
      </section>
    </main>
  );
}
