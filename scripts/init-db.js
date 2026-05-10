const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const index = trimmed.indexOf("=");

    if (index === -1) {
      continue;
    }

    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    process.env[key] = process.env[key] || value;
  }
}

async function main() {
  loadEnv(path.join(process.cwd(), ".env.local"));

  const database = process.env.DB_NAME || "finance_tracker";
  const sslEnabled = process.env.DB_SSL === "true";
  const sqlPath = path.join(process.cwd(), "sql", "finance_tracker.sql");
  const schema = fs.readFileSync(sqlPath, "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || process.env.DB_PASSWORD || "",
    ssl: sslEnabled ? { minVersion: "TLSv1.2" } : undefined,
    multipleStatements: true,
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await connection.query(`USE \`${database}\``);
  await connection.query(schema);
  await connection.end();

  console.log(`Database schema ready: ${database}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
