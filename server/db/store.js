// Data layer using MySQL. Same API as the old mongoose/in-memory version:
// connectDb(), dbMode(), collection(name).create/find/findOne/update/remove
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import crypto from "crypto";

// ---------- load .env from the project root ----------
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../../.env");
const result = dotenv.config({ path: envPath, override: true });
console.log("Looking for .env at:", envPath);
console.log(
  "dotenv:",
  result.error ? result.error.message : "loaded",
  "| password set:",
  !!process.env.DB_PASSWORD
);

let pool = null;
let mode = "memory";
export const dbMode = () => mode;

export async function connectDb() {
  const cfg = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  };
  const dbName = process.env.DB_NAME || "silentmind";
  try {
    const boot = await mysql.createConnection(cfg);
    await boot.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`
    );
    await boot.end();

    pool = mysql.createPool({
      ...cfg,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
    });
    await pool.query("SELECT 1");
    mode = "mysql";
    console.log("MySQL connected (database: " + dbName + ")");
  } catch (e) {
    console.error("MySQL connection failed: " + e.message);
    process.exit(1);
  }
}

// ---------- helpers ----------
const ready = new Map();

function ensureTable(table) {
  if (!ready.has(table)) {
    ready.set(
      table,
      pool.query(
        `CREATE TABLE IF NOT EXISTS \`${table}\` (
           _id VARCHAR(36) PRIMARY KEY,
           data JSON NOT NULL,
           createdAt DATETIME(3) NOT NULL,
           updatedAt DATETIME(3) NOT NULL
         ) CHARACTER SET utf8mb4`
      )
    );
  }
  return ready.get(table);
}

const FIELD = /^[A-Za-z0-9_]+$/;

function buildWhere(query = {}) {
  const parts = [];
  const params = [];
  for (const [k, v] of Object.entries(query)) {
    if (!FIELD.test(k)) throw new Error("Invalid field name: " + k);
    if (k === "_id") parts.push("_id = ?");
    else parts.push(`JSON_UNQUOTE(JSON_EXTRACT(data, '$.${k}')) = ?`);
    params.push(String(v));
  }
  return { sql: parts.length ? "WHERE " + parts.join(" AND ") : "", params };
}

function toDoc(row) {
  if (!row) return null;
  const data = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
  return {
    _id: row._id,
    ...data,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function cleanData(obj) {
  const { _id, createdAt, updatedAt, ...rest } = obj || {};
  return rest;
}

// ---------- collection ----------
export const collection = (name) => {
  const table = "col_" + String(name).replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();

  return {
    async create(data) {
      await ensureTable(table);
      const now = new Date();
      const _id = crypto.randomUUID();
      await pool.query(
        `INSERT INTO \`${table}\` (_id, data, createdAt, updatedAt) VALUES (?, ?, ?, ?)`,
        [_id, JSON.stringify(cleanData(data)), now, now]
      );
      return { _id, ...cleanData(data), createdAt: now, updatedAt: now };
    },

    async find(query = {}, { sort = "-createdAt", limit = 0 } = {}) {
      await ensureTable(table);
      const { sql, params } = buildWhere(query);
      const desc = sort.startsWith("-");
      const key = sort.replace(/^-/, "");
      if (!FIELD.test(key)) throw new Error("Invalid sort field: " + key);
      const orderCol = ["createdAt", "updatedAt", "_id"].includes(key)
        ? `\`${key}\``
        : `JSON_UNQUOTE(JSON_EXTRACT(data, '$.${key}'))`;
      const lim = limit ? `LIMIT ${Math.max(0, parseInt(limit, 10) || 0)}` : "";
      const [rows] = await pool.query(
        `SELECT * FROM \`${table}\` ${sql} ORDER BY ${orderCol} ${desc ? "DESC" : "ASC"} ${lim}`,
        params
      );
      return rows.map(toDoc);
    },

    async findOne(query = {}) {
      await ensureTable(table);
      const { sql, params } = buildWhere(query);
      const [rows] = await pool.query(
        `SELECT * FROM \`${table}\` ${sql} LIMIT 1`,
        params
      );
      return toDoc(rows[0]);
    },

    async update(query, patch) {
      await ensureTable(table);
      const { sql, params } = buildWhere(query);
      const [rows] = await pool.query(
        `SELECT * FROM \`${table}\` ${sql} LIMIT 1`,
        params
      );
      if (!rows[0]) return null;
      const existing = toDoc(rows[0]);
      const merged = { ...cleanData(existing), ...cleanData(patch) };
      const now = new Date();
      await pool.query(
        `UPDATE \`${table}\` SET data = ?, updatedAt = ? WHERE _id = ?`,
        [JSON.stringify(merged), now, existing._id]
      );
      return { _id: existing._id, ...merged, createdAt: existing.createdAt, updatedAt: now };
    },

    async remove(query = {}) {
      await ensureTable(table);
      const { sql, params } = buildWhere(query);
      const [r] = await pool.query(`DELETE FROM \`${table}\` ${sql}`, params);
      return r.affectedRows;
    },
  };
};