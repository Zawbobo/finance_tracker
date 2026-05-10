"use client";

import { useState } from "react";

function getInitialForm(transaction) {
  const today = new Date().toISOString().slice(0, 10);

  return {
    amount: transaction?.amount ?? "",
    type: transaction?.type ?? "expense",
    category_id: transaction?.category_id ?? "",
    description: transaction?.description ?? "",
    transaction_date: transaction?.transaction_date ?? today,
  };
}

export default function TransactionForm({ categories, editingTransaction, onCancel, onSaved }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState(() => getInitialForm(editingTransaction));
  const [error, setError] = useState("");
  const editing = Boolean(editingTransaction);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    const response = await fetch(editing ? `/api/transactions/${editingTransaction.id}` : "/api/transactions", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not save transaction.");
      return;
    }

    const category = categories.find((item) => String(item.id) === String(form.category_id));
    const savedTransaction = editing
      ? {
          ...editingTransaction,
          ...form,
          amount: Number(form.amount),
          category_id: form.category_id || null,
          category_name: category?.name || null,
        }
      : data;

    setForm({ amount: "", type: "expense", category_id: "", description: "", transaction_date: today });
    onSaved(savedTransaction);
  }

  return (
    <form className="panel form-grid" onSubmit={submit}>
      <label>
        Amount
        <input min="0" onChange={(event) => update("amount", event.target.value)} step="0.01" type="number" value={form.amount} />
      </label>
      <label>
        Type
        <select onChange={(event) => update("type", event.target.value)} value={form.type}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label>
        Category
        <select onChange={(event) => update("category_id", event.target.value)} value={form.category_id}>
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input onChange={(event) => update("transaction_date", event.target.value)} type="date" value={form.transaction_date} />
      </label>
      <label className="wide">
        Description
        <input onChange={(event) => update("description", event.target.value)} value={form.description} />
      </label>
      {error && <p className="error wide">{error}</p>}
      <div className="form-actions">
        <button type="submit">{editing ? "Save transaction" : "Add transaction"}</button>
        {editing && (
          <button className="secondary" onClick={onCancel} type="button">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
