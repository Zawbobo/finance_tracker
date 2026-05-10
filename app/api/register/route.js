import { query } from "@/lib/db";
import { authCookie, badRequest, hashPassword, json, requireFields } from "@/lib/utils";

export async function POST(request) {
  try {
    const body = await request.json();
    const missing = requireFields(body, ["username", "password"]);

    if (missing) {
      return badRequest(missing);
    }

    if (body.password.length < 6) {
      return badRequest("Password must be at least 6 characters.");
    }

    const result = await query(
      "INSERT INTO users (username, password) VALUES (:username, :password)",
      {
        username: body.username.trim(),
        password: hashPassword(body.password),
      },
    );

    return new Response(JSON.stringify({ id: result.insertId, username: body.username.trim() }), {
      status: 201,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": authCookie(result.insertId),
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return badRequest("Username is already taken.");
    }

    return json({ error: "Could not register user." }, 500);
  }
}
