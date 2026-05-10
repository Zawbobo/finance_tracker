import { formatMoney } from "@/lib/format";

export default function ExpenseChart({ items }) {
  const max = Math.max(...items.map((item) => Number(item.total)), 0);

  if (!items.length) {
    return <p className="muted">No expense data yet.</p>;
  }

  return (
    <div className="bar-list">
      {items.map((item) => {
        const amount = Number(item.total);
        const budget = Number(item.budget_amount || 0);
        const overBudget = budget > 0 && amount > budget;
        const base = budget || max;
        const width = base ? Math.max(Math.min((amount / base) * 100, 100), 4) : 0;

        return (
          <div className="bar-row" key={item.name}>
            <div className="bar-label">
              <span>{item.name}</span>
              <strong className={overBudget ? "over-budget-text" : ""}>
                {formatMoney(amount)}
                {budget > 0 ? ` / ${formatMoney(budget)}` : ""}
              </strong>
            </div>
            <div className="bar-track">
              <div className={`bar-fill${overBudget ? " over-budget-fill" : ""}`} style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
