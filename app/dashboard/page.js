"use client";

import BudgetCard from "@/components/BudgetCard";
import DashboardStats from "@/components/DashboardStats";
import ExpenseChart from "@/components/ExpenseChart";
import { formatMoney } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/dashboard");
      const payload = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setError(payload.error || "Could not load dashboard.");
        return;
      }

      setData(payload);
    }

    load();
  }, [router]);

  if (error) {
    return (
      <main className="page">
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="page">
        <p className="muted">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>
      <DashboardStats totals={data.totals} />
      <div className="content-grid">
        <section className="panel">
          <h2>Expenses by category</h2>
          <ExpenseChart items={data.categoryExpenses} />
        </section>
        <section className="panel">
          <h2>Recent transactions</h2>
          {data.recent.length ? (
            <ul className="plain-list">
              {data.recent.map((transaction) => (
                <li key={transaction.id}>
                  <span>{transaction.description || transaction.category_name || "Transaction"}</span>
                  <strong>{formatMoney(transaction.amount)}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No transactions yet.</p>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Budgets</h2>
        <div className="card-grid">
          {data.budgets.length ? (
            data.budgets.map((budget) => <BudgetCard budget={budget} key={budget.id} />)
          ) : (
            <p className="muted">No budgets yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
