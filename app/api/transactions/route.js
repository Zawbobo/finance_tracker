import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

const transactionSelect = `
  SELECT t.id, t.category_id, c.name AS category_name, t.amount, t.type, t.description,
         DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS transaction_date
  FROM transactions t
  LEFT JOIN categories c ON c.id = t.category_id
  WHERE t.user_id = :userId
`;

export async function GET(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const transactions = await query(`${transactionSelect} ORDER BY t.transaction_date DESC, t.id DESC`, { userId });
  return json(transactions);
}

export async function POST(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const body = await request.json();
  const missing = requireFields(body, ["amount", "type", "transaction_date"]);

  if (missing) {
    return badRequest(missing);
  }

  if (!["income", "expense"].includes(body.type)) {
    return badRequest("Type must be income or expense.");
  }

  const result = await query(
    `INSERT INTO transactions (user_id, category_id, amount, type, description, transaction_date)
     VALUES (:userId, :categoryId, :amount, :type, :description, :transactionDate)`,
    {
      userId,
      categoryId: body.category_id || null,
      amount: Number(body.amount),
      type: body.type,
      description: body.description || "",
      transactionDate: body.transaction_date,
    },
  );

  const rows = await query(`${transactionSelect} AND t.id = :id`, { userId, id: result.insertId });
  return json(rows[0], 201);
}
