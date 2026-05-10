import { query } from "@/lib/db";
import { getUserId, json, unauthorized } from "@/lib/utils";

export async function GET(request) {
  const userId = getUserId(request);
  const currentMonth = new Date().toISOString().slice(0, 7);

  if (!userId) {
    return unauthorized();
  }

  const totals = await query(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
     FROM transactions
     WHERE user_id = :userId`,
    { userId },
  );
  const categoryExpenses = await query(
    `SELECT expenses.name, expenses.total, COALESCE(budgets.budget_amount, 0) AS budget_amount
     FROM (
       SELECT t.category_id, COALESCE(c.name, 'Uncategorized') AS name, COALESCE(SUM(t.amount), 0) AS total
       FROM transactions t
       LEFT JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = :userId
         AND t.type = 'expense'
         AND DATE_FORMAT(t.transaction_date, '%Y-%m') = :currentMonth
       GROUP BY t.category_id, c.name
     ) expenses
     LEFT JOIN (
       SELECT category_id, COALESCE(SUM(amount), 0) AS budget_amount
       FROM budgets
       WHERE user_id = :userId AND month = :currentMonth
       GROUP BY category_id
     ) budgets ON budgets.category_id = expenses.category_id
     ORDER BY expenses.total DESC`,
    { userId, currentMonth },
  );
  const recent = await query(
    `SELECT t.id, t.amount, t.type, t.description, DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS transaction_date,
            c.name AS category_name
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = :userId
     ORDER BY t.transaction_date DESC, t.id DESC
     LIMIT 5`,
    { userId },
  );
  const budgets = await query(
    `SELECT b.id, b.amount AS budget_amount, b.month, c.name AS category_name,
            COALESCE(SUM(t.amount), 0) AS spent
     FROM budgets b
     INNER JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t
       ON t.category_id = b.category_id
      AND t.user_id = b.user_id
      AND t.type = 'expense'
      AND DATE_FORMAT(t.transaction_date, '%Y-%m') = b.month
     WHERE b.user_id = :userId
     GROUP BY b.id, b.amount, b.month, c.name
     ORDER BY b.month DESC, c.name`,
    { userId },
  );

  const income = Number(totals[0].income || 0);
  const expenses = Number(totals[0].expenses || 0);

  return json({
    totals: {
      income,
      expenses,
      balance: income - expenses,
    },
    categoryExpenses,
    recent,
    budgets,
  });
}
