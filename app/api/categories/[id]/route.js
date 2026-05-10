import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

export async function PUT(request, context) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const { id } = await context.params;
  const body = await request.json();
  const missing = requireFields(body, ["name"]);

  if (missing) {
    return badRequest(missing);
  }

  await query("UPDATE categories SET name = :name WHERE id = :id AND user_id = :userId", {
    id,
    userId,
    name: body.name.trim(),
  });

  return json({ id: Number(id), name: body.name.trim() });
}

export async function DELETE(request, context) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const { id } = await context.params;
  await query("DELETE FROM categories WHERE id = :id AND user_id = :userId", { id, userId });

  return json({ ok: true });
}
