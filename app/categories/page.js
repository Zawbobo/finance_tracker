"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const response = await fetch("/api/categories");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!active) {
        return;
      }

      if (!response.ok) {
        setError(data.error || "Could not load categories.");
        return;
      }

      setCategories(data);
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    const editing = Boolean(editingCategory);

    const response = await fetch(editing ? `/api/categories/${editingCategory.id}` : "/api/categories", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not add category.");
      return;
    }

    setName("");
    setEditingCategory(null);
    setCategories((current) => {
      const next = editing
        ? current.map((category) => (category.id === editingCategory.id ? data : category))
        : [...current, data];

      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  async function remove(id) {
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    setCategories((current) => current.filter((category) => category.id !== id));
    setEditingCategory((current) => (current?.id === id ? null : current));
  }

  function editCategory(category) {
    setEditingCategory(category);
    setName(category.name);
  }

  function cancelEdit() {
    setEditingCategory(null);
    setName("");
  }

  return (
    <main className="page narrow">
      <div className="page-header">
        <h1>Categories</h1>
      </div>
      <form className="panel inline-form" onSubmit={submit}>
        <label>
          Category name
          <input onChange={(event) => setName(event.target.value)} value={name} />
        </label>
        <div className="form-actions">
          <button type="submit">{editingCategory ? "Save category" : "Add category"}</button>
          {editingCategory && (
            <button className="secondary" onClick={cancelEdit} type="button">
              Cancel
            </button>
          )}
        </div>
      </form>
      {error && <p className="error">{error}</p>}
      <section className="panel">
        <h2>Your categories</h2>
        {categories.length ? (
          <ul className="plain-list">
            {categories.map((category) => (
              <li key={category.id}>
                <span>{category.name}</span>
                <div className="item-actions">
                  <button className="secondary" onClick={() => editCategory(category)} type="button">
                    Edit
                  </button>
                  <button className="secondary danger" onClick={() => remove(category.id)} type="button">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No categories yet.</p>
        )}
      </section>
    </main>
  );
}
