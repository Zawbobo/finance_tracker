import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

export async function PUT(request, context) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const { id } = await context.params;
  const body = await request.json();
  const missing = requireFields(body, ["amount", "type", "transaction_date"]);

  if (missing) {
    return badRequest(missing);
  }

  if (!["income", "expense"].includes(body.type)) {
    return badRequest("Type must be income or expense.");
  }

  await query(
    `UPDATE transactions
     SET category_id = :categoryId, amount = :amount, type = :type,
         description = :description, transaction_date = :transactionDate
     WHERE id = :id AND user_id = :userId`,
    {
      id,
      userId,
      categoryId: body.category_id || null,
      amount: Number(body.amount),
      type: body.type,
      description: body.description || "",
      transactionDate: body.transaction_date,
    },
  );

  return json({ ok: true });
}

export async function DELETE(request, context) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const { id } = await context.params;
  await query("DELETE FROM transactions WHERE id = :id AND user_id = :userId", { id, userId });

  return json({ ok: true });
}
