/**
 * TaskFlow — Backend Server
 * Express + SQLite (better-sqlite3) + JWT Auth
 * Port: 4000 (dev) / process.env.PORT (production)
 */
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import jwt from 'jsonwebtoken';

const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'taskflow_super_secret_key_2025';

// ── Database Setup ──────────────────────────────────
const db = new Database('taskflow.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    username  TEXT    NOT NULL UNIQUE,
    password  TEXT    NOT NULL,
    created_at TEXT   DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    title       TEXT    NOT NULL,
    description TEXT    DEFAULT '',
    priority    TEXT    DEFAULT 'medium',
    due_date    TEXT    DEFAULT NULL,
    completed   INTEGER DEFAULT 0,
    created_at  TEXT    DEFAULT (datetime('now')),
    updated_at  TEXT    DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

console.log('✅ SQLite database ready (taskflow.db)');

// ── JWT Middleware ──────────────────────────────────
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized — token missing' });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    req.username = payload.username;
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized — invalid token' });
  }
}

// ── Auth Routes ─────────────────────────────────────

// POST /auth/register
app.post('/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  if (username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run(username, hashed);

  const token = jwt.sign({ userId: result.lastInsertRowid, username }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, username });
});

// POST /auth/login
app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

// ── Task Routes (all protected) ──────────────────────

// GET /tasks — fetch all tasks for the authenticated user
app.get('/tasks', requireAuth, (req, res) => {
  const tasks = db.prepare(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.userId);

  // Convert SQLite integer booleans
  const normalized = tasks.map(t => ({ ...t, completed: t.completed === 1 }));
  res.json(normalized);
});

// POST /tasks — create a new task
app.post('/tasks', requireAuth, (req, res) => {
  const { title, description = '', priority = 'medium', due_date = null } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority)) {
    return res.status(400).json({ error: 'Priority must be low, medium, or high' });
  }

  const result = db.prepare(
    'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)'
  ).run(req.userId, title.trim(), description.trim(), priority, due_date || null);

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ ...task, completed: task.completed === 1 });
});

// PATCH /tasks/:id — toggle completed or update fields
app.patch('/tasks/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, req.userId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { completed, title, description, priority, due_date } = req.body;

  const updatedCompleted = completed !== undefined ? (completed ? 1 : 0) : task.completed;
  const updatedTitle = title !== undefined ? title.trim() : task.title;
  const updatedDesc = description !== undefined ? description.trim() : task.description;
  const updatedPriority = priority !== undefined ? priority : task.priority;
  const updatedDue = due_date !== undefined ? due_date : task.due_date;

  db.prepare(`
    UPDATE tasks
    SET completed = ?, title = ?, description = ?, priority = ?, due_date = ?, updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(updatedCompleted, updatedTitle, updatedDesc, updatedPriority, updatedDue, id, req.userId);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json({ ...updated, completed: updated.completed === 1 });
});

// DELETE /tasks/:id — delete a task
app.delete('/tasks/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, req.userId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, req.userId);
  res.json({ message: 'Task deleted successfully' });
});

// ── Health Check ────────────────────────────────────
app.get('/health', (_, res) => {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const taskCount = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count;
  res.json({ status: 'ok', users: userCount, tasks: taskCount });
});

// ── Serve React frontend (production) ───────────────
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));
// SPA fallback — all non-API routes return index.html
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ error: 'Not found' });
    }
  });
});

// ── Start Server ────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 TaskFlow server running on http://localhost:${PORT}`);
  console.log(`📋 API: GET|POST /tasks · PATCH|DELETE /tasks/:id · POST /auth/register|login`);
  console.log(`🌐 Frontend: served from dist/`);
});
