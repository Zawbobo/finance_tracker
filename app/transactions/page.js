"use client";

import TransactionForm from "@/components/TransactionForm";
import TransactionList from "@/components/TransactionList";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const [transactionsResponse, categoriesResponse] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/categories"),
      ]);

      if (transactionsResponse.status === 401 || categoriesResponse.status === 401) {
        router.push("/login");
        return;
      }

      const transactionsData = await transactionsResponse.json();
      const categoriesData = await categoriesResponse.json();

      if (!active) {
        return;
      }

      if (!transactionsResponse.ok || !categoriesResponse.ok) {
        setError(transactionsData.error || categoriesData.error || "Could not load transactions.");
        return;
      }

      setTransactions(transactionsData);
      setCategories(categoriesData);
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  async function remove(id) {
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    setTransactions((current) => current.filter((transaction) => transaction.id !== id));
    setEditingTransaction((current) => (current?.id === id ? null : current));
  }

  function saveTransaction(transaction) {
    setTransactions((current) => {
      const exists = current.some((item) => item.id === transaction.id);

      if (exists) {
        return current.map((item) => (item.id === transaction.id ? transaction : item));
      }

      return [transaction, ...current];
    });
    setEditingTransaction(null);
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Transactions</h1>
      </div>
      {error && <p className="error">{error}</p>}
      <TransactionForm
        categories={categories}
        editingTransaction={editingTransaction}
        key={editingTransaction?.id || "new-transaction"}
        onCancel={() => setEditingTransaction(null)}
        onSaved={saveTransaction}
      />
      <section className="panel">
        <h2>History</h2>
        <TransactionList onDelete={remove} onEdit={setEditingTransaction} transactions={transactions} />
      </section>
    </main>
  );
}
