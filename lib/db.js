import mysql from "mysql2/promise";

let pool;

export function getPool() {
  if (!pool) {
    const sslEnabled = process.env.DB_SSL === "true";

    pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASS || process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "finance_tracker",
      ssl: sslEnabled ? { minVersion: "TLSv1.2" } : undefined,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true,
    });
  }

  return pool;
}

export async function query(sql, params = {}) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}
