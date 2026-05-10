import { query } from "@/lib/db";
import { badRequest, getUserId, json, requireFields, unauthorized } from "@/lib/utils";

export async function GET(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const categories = await query("SELECT id, name FROM categories WHERE user_id = :userId ORDER BY name", {
    userId,
  });

  return json(categories);
}

export async function POST(request) {
  const userId = getUserId(request);

  if (!userId) {
    return unauthorized();
  }

  const body = await request.json();
  const missing = requireFields(body, ["name"]);

  if (missing) {
    return badRequest(missing);
  }

  const result = await query("INSERT INTO categories (user_id, name) VALUES (:userId, :name)", {
    userId,
    name: body.name.trim(),
  });

  return json({ id: result.insertId, name: body.name.trim() }, 201);
}
