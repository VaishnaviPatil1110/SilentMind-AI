// Hybrid Data Layer: Uses MySQL when available, automatically falls back to In-Memory on cloud (Render)
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import crypto from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../../.env");
dotenv.config({ path: envPath, override: true });

let pool = null;
let mode = "memory";
const memStore = new Map();

export const dbMode = () => mode;

export async function connectDb() {
  // If no DB_HOST is provided in production (e.g. Render), switch directly to memory mode
  if (!process.env.DB_HOST && process.env.NODE_ENV === "production") {
    mode = "memory";
    console.log("Running in In-Memory mode (no DB_HOST configured)");
    return;
  }

  const cfg = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    connectTimeout: 4000,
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
    mode = "memory";
    pool = null;
    console.warn("MySQL unavailable (" + e.message + "). Falling back to In-Memory mode!");
  }
}

// ---------- MySQL helpers ----------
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

// ---------- In-Memory helpers ----------
function getMemList(table) {
  if (!memStore.has(table)) memStore.set(table, []);
  return memStore.get(table);
}

function matchesQuery(doc, query = {}) {
  return Object.entries(query).every(([k, v]) => String(doc[k]) === String(v));
}

// ---------- collection ----------
export const collection = (name) => {
  const table = "col_" + String(name).replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();

  return {
    async create(data) {
      const now = new Date();
      const _id = crypto.randomUUID();
      const clean = cleanData(data);

      if (mode === "mysql" && pool) {
        await ensureTable(table);
        await pool.query(
          `INSERT INTO \`${table}\` (_id, data, createdAt, updatedAt) VALUES (?, ?, ?, ?)`,
          [_id, JSON.stringify(clean), now, now]
        );
        return { _id, ...clean, createdAt: now, updatedAt: now };
      }

      const doc = { _id, ...clean, createdAt: now, updatedAt: now };
      getMemList(table).push(doc);
      return { ...doc };
    },

    async find(query = {}, { sort = "-createdAt", limit = 0 } = {}) {
      const desc = sort.startsWith("-");
      const key = sort.replace(/^-/, "");

      if (mode === "mysql" && pool) {
        await ensureTable(table);
        const { sql, params } = buildWhere(query);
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
      }

      let list = getMemList(table).filter((d) => matchesQuery(d, query));
      list.sort((a, b) => {
        const av = a[key] instanceof Date ? a[key].getTime() : String(a[key] ?? "");
        const bv = b[key] instanceof Date ? b[key].getTime() : String(b[key] ?? "");
        if (av < bv) return desc ? 1 : -1;
        if (av > bv) return desc ? -1 : 1;
        return 0;
      });
      if (limit > 0) list = list.slice(0, limit);
      return list.map((d) => ({ ...d }));
    },

    async findOne(query = {}) {
      if (mode === "mysql" && pool) {
        await ensureTable(table);
        const { sql, params } = buildWhere(query);
        const [rows] = await pool.query(
          `SELECT * FROM \`${table}\` ${sql} LIMIT 1`,
          params
        );
        return toDoc(rows[0]);
      }

      const found = getMemList(table).find((d) => matchesQuery(d, query));
      return found ? { ...found } : null;
    },

    async update(query, patch) {
      if (mode === "mysql" && pool) {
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
      }

      const list = getMemList(table);
      const idx = list.findIndex((d) => matchesQuery(d, query));
      if (idx === -1) return null;
      const existing = list[idx];
      const merged = { ...cleanData(existing), ...cleanData(patch) };
      const now = new Date();
      const updated = { _id: existing._id, ...merged, createdAt: existing.createdAt, updatedAt: now };
      list[idx] = updated;
      return { ...updated };
    },

    async remove(query = {}) {
      if (mode === "mysql" && pool) {
        await ensureTable(table);
        const { sql, params } = buildWhere(query);
        const [r] = await pool.query(`DELETE FROM \`${table}\` ${sql}`, params);
        return r.affectedRows;
      }

      const list = getMemList(table);
      const before = list.length;
      const remaining = list.filter((d) => !matchesQuery(d, query));
      memStore.set(table, remaining);
      return before - remaining.length;
    },
  };
};
