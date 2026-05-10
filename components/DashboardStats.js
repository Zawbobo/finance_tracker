import { formatMoney } from "@/lib/format";

export default function DashboardStats({ totals }) {
  const stats = [
    { label: "Income", value: totals.income },
    { label: "Expenses", value: totals.expenses },
    { label: "Balance", value: totals.balance },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat) => (
        <section className="stat-box" key={stat.label}>
          <span>{stat.label}</span>
          <strong>{formatMoney(stat.value)}</strong>
        </section>
      ))}
    </div>
  );
}
