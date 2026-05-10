"use client";

import BudgetCard from "@/components/BudgetCard";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BudgetsPage() {
  const router = useRouter();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category_id: "", amount: "", month: currentMonth });
  const [editingBudget, setEditingBudget] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const [budgetsResponse, categoriesResponse] = await Promise.all([fetch("/api/budgets"), fetch("/api/categories")]);

      if (budgetsResponse.status === 401 || categoriesResponse.status === 401) {
        router.push("/login");
        return;
      }

      const budgetsData = await budgetsResponse.json();
      const categoriesData = await categoriesResponse.json();

      if (!active) {
        return;
      }

      if (!budgetsResponse.ok || !categoriesResponse.ok) {
        setError(budgetsData.error || categoriesData.error || "Could not load budgets.");
        return;
      }

      setBudgets(budgetsData);
      setCategories(categoriesData);
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const editing = Boolean(editingBudget);

    const response = await fetch(editing ? `/api/budgets/${editingBudget.id}` : "/api/budgets", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not add budget.");
      return;
    }

    const category = categories.find((item) => String(item.id) === String(form.category_id));
    const savedBudget = editing
      ? {
          ...editingBudget,
          ...form,
          amount: Number(form.amount),
          budget_amount: Number(form.amount),
          category_name: category?.name || editingBudget.category_name,
        }
      : data;

    const refreshResponse = await fetch("/api/budgets");
    const refreshData = await refreshResponse.json();

    if (refreshResponse.ok) {
      setBudgets(refreshData);
    } else {
      setBudgets((current) => {
        if (editing) {
          return current.map((budget) => (budget.id === editingBudget.id ? savedBudget : budget));
        }

        return [savedBudget, ...current];
      });
    }

    setForm({ category_id: "", amount: "", month: currentMonth });
    setEditingBudget(null);
  }

  async function remove(id) {
    await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    setBudgets((current) => current.filter((budget) => budget.id !== id));
    setEditingBudget((current) => (current?.id === id ? null : current));
  }

  function editBudget(budget) {
    setEditingBudget(budget);
    setForm({
      category_id: budget.category_id,
      amount: budget.amount ?? budget.budget_amount ?? "",
      month: budget.month,
    });
  }

  function cancelEdit() {
    setEditingBudget(null);
    setForm({ category_id: "", amount: "", month: currentMonth });
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Budgets</h1>
      </div>
      <form className="panel form-grid" onSubmit={submit}>
        <label>
          Category
          <select onChange={(event) => update("category_id", event.target.value)} value={form.category_id}>
            <option value="">Choose category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Amount
          <input min="0" onChange={(event) => update("amount", event.target.value)} step="0.01" type="number" value={form.amount} />
        </label>
        <label>
          Month
          <input onChange={(event) => update("month", event.target.value)} type="month" value={form.month} />
        </label>
        {error && <p className="error wide">{error}</p>}
        <div className="form-actions">
          <button type="submit">{editingBudget ? "Save budget" : "Add budget"}</button>
          {editingBudget && (
            <button className="secondary" onClick={cancelEdit} type="button">
              Cancel
            </button>
          )}
        </div>
      </form>
      <section className="panel">
        <h2>Your budgets</h2>
        <div className="card-grid">
          {budgets.length ? (
            budgets.map((budget) => <BudgetCard budget={budget} key={budget.id} onDelete={remove} onEdit={editBudget} />)
          ) : (
            <p className="muted">No budgets yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
