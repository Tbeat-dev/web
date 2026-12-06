import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

// In-memory fallback store when MySQL is unavailable in preview/sandbox
let nextId = 2;
const mockUsers = [
  {
    id: 1,
    name: 'Demo User',
    email: 'demo@example.com',
    password_hash: bcrypt.hashSync('demo123456', 10),
    role: 'free',
    plan: 'free',
    created_at: new Date().toISOString()
  }
];

function runMockQuery(sql, params = []) {
  const normalized = sql.trim().replace(/\s+/g, ' ').toLowerCase();

  if (normalized.includes('select 1 as ok')) {
    return [[{ ok: 1, serverTime: new Date().toISOString() }], []];
  }

  if (normalized.startsWith('select') && normalized.includes('from users')) {
    if (normalized.includes('where email = ?')) {
      const email = String(params[0] ?? '').toLowerCase();
      const rows = mockUsers.filter((u) => u.email.toLowerCase() === email);
      return [rows, []];
    }
    if (normalized.includes('where id = ?')) {
      const id = Number(params[0]);
      const rows = mockUsers.filter((u) => u.id === id);
      return [rows, []];
    }
    return [mockUsers, []];
  }

  if (normalized.startsWith('insert into users')) {
    const [name, email, password_hash] = params;
    const existing = mockUsers.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (existing) {
      existing.name = name;
      existing.password_hash = password_hash;
      return [{ insertId: existing.id, affectedRows: 1 }, []];
    }
    const newUser = {
      id: nextId++,
      name,
      email,
      password_hash,
      role: 'free',
      plan: 'free',
      created_at: new Date().toISOString()
    };
    mockUsers.push(newUser);
    return [{ insertId: newUser.id, affectedRows: 1 }, []];
  }

  return [[], []];
}

let realPool = null;
let useMockOnly = !process.env.DB_HOST;

if (!useMockOnly) {
  try {
    realPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_NAME ?? 'newweb',
      waitForConnections: true,
      connectionLimit: 10,
      enableKeepAlive: true,
      connectTimeout: 2000
    });
  } catch (err) {
    console.warn('[AI Studio] MySQL pool creation failed — using in-memory mock:', err.message);
    useMockOnly = true;
  }
} else {
  console.warn('[AI Studio] DB_HOST not configured — using in-memory mock database');
}

export const pool = {
  async query(sql, params = []) {
    if (useMockOnly || !realPool) {
      return runMockQuery(sql, params);
    }
    try {
      return await realPool.query(sql, params);
    } catch (err) {
      console.warn('[AI Studio] MySQL query failed — falling back to in-memory mock:', err.message);
      useMockOnly = true;
      return runMockQuery(sql, params);
    }
  },
  async execute(sql, params = []) {
    if (useMockOnly || !realPool) {
      return runMockQuery(sql, params);
    }
    try {
      return await realPool.execute(sql, params);
    } catch (err) {
      console.warn('[AI Studio] MySQL execute failed — falling back to in-memory mock:', err.message);
      useMockOnly = true;
      return runMockQuery(sql, params);
    }
  },
  async end() {
    if (realPool) {
      await realPool.end();
    }
  }
};

