import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

const budgetSelect = `
  SELECT b.id, b.category_id, c.name AS category_name, b.amount, b.amount AS budget_amount,
         COALESCE(SUM(t.amount), 0) AS spent, b.month
  FROM budgets b
  INNER JOIN categories c ON c.id = b.category_id
  LEFT JOIN transactions t
    ON t.category_id = b.category_id
   AND t.user_id = b.user_id
   AND t.type = 'expense'
   AND DATE_FORMAT(t.transaction_date, '%Y-%m') = b.month
  WHERE b.user_id = :userId
`;
const budgetGroup = "GROUP BY b.id, b.category_id, c.name, b.amount, b.month";

export async function GET(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const budgets = await query(`${budgetSelect} ${budgetGroup} ORDER BY b.month DESC, c.name`, { userId });
  return json(budgets);
}

export async function POST(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const body = await request.json();
  const missing = requireFields(body, ["category_id", "amount", "month"]);

  if (missing) {
    return badRequest(missing);
  }

  const result = await query(
    "INSERT INTO budgets (user_id, category_id, amount, month) VALUES (:userId, :categoryId, :amount, :month)",
    {
      userId,
      categoryId: body.category_id,
      amount: Number(body.amount),
      month: body.month,
    },
  );

  const rows = await query(`${budgetSelect} AND b.id = :id ${budgetGroup}`, { userId, id: result.insertId });
  return json(rows[0], 201);
}
