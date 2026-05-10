import { query } from "@/lib/db";
import { authCookie, badRequest, clearAuthCookie, json, requireFields, verifyPassword } from "@/lib/utils";

export async function POST(request) {
  try {
    const body = await request.json();
    const missing = requireFields(body, ["username", "password"]);

    if (missing) {
      return badRequest(missing);
    }

    const users = await query("SELECT id, username, password FROM users WHERE username = :username LIMIT 1", {
      username: body.username.trim(),
    });
    const user = users[0];

    if (!user || !verifyPassword(body.password, user.password)) {
      return json({ error: "Invalid username or password." }, 401);
    }

    return new Response(JSON.stringify({ id: user.id, username: user.username }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": authCookie(user.id),
      },
    });
  } catch {
    return json({ error: "Could not log in." }, 500);
  }
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": clearAuthCookie(),
    },
  });
}
