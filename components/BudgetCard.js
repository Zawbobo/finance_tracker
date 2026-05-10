import { formatMoney } from "@/lib/format";

export default function BudgetCard({ budget, onDelete, onEdit }) {
  const spent = Number(budget.spent ?? 0);
  const amount = Number(budget.budget_amount ?? budget.amount ?? 0);
  const percent = amount ? Math.min((spent / amount) * 100, 100) : 0;
  const overBudget = amount > 0 && spent > amount;

  return (
    <article className={`budget-card${overBudget ? " over-budget" : ""}`}>
      <div>
        <h3>{budget.category_name}</h3>
        <p className="muted">{budget.month}</p>
      </div>
      <p className={overBudget ? "over-budget-text" : ""}>
        {formatMoney(spent)} spent of {formatMoney(amount)}
      </p>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${percent}%` }} />
      </div>
      {(onEdit || onDelete) && (
        <div className="item-actions">
          {onEdit && (
            <button className="secondary" onClick={() => onEdit(budget)} type="button">
              Edit
            </button>
          )}
          {onDelete && (
            <button className="secondary danger" onClick={() => onDelete(budget.id)} type="button">
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
