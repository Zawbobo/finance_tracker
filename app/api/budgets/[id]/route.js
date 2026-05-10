import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

export async function PUT(request, context) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const { id } = await context.params;
  const body = await request.json();
  const missing = requireFields(body, ["category_id", "amount", "month"]);

  if (missing) {
    return badRequest(missing);
  }

  await query(
    "UPDATE budgets SET category_id = :categoryId, amount = :amount, month = :month WHERE id = :id AND user_id = :userId",
    {
      id,
      userId,
      categoryId: body.category_id,
      amount: Number(body.amount),
      month: body.month,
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
  await query("DELETE FROM budgets WHERE id = :id AND user_id = :userId", { id, userId });

  return json({ ok: true });
}
