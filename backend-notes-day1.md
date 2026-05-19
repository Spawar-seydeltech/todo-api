# Backend Development Notes — Swap
### Node.js + Express + PostgreSQL

---

# ⚠️ SILLY MISTAKES — READ THIS FIRST EVERY DAY

> These are real mistakes made on Day 1. Glance at this list before running any code.

### 🔴 Missing `.js` in import paths
ES Modules require the full filename — Node will throw `ERR_MODULE_NOT_FOUND`
```javascript
// ❌ WRONG
import todosRouter from "./routes/todos"
import pool from "../db"

// ✅ CORRECT
import todosRouter from "./routes/todos.js"
import pool from "../db.js"
```

### 🔴 Forgetting to import before using
Used `pool` in controller without importing it → `ReferenceError: pool is not defined`
Always check: if you're using something, did you import it at the top?

### 🔴 Wrong variable name in callback
```javascript
// ❌ WRONG — parameter named 'todos' but used 'todo' inside
todos.findIndex((todos) => todo.id === id)

// ✅ CORRECT
todos.findIndex((todo) => todo.id === id)
```

### 🔴 `app` used in routes file instead of `router`
`app` lives in `server.js`. In route files always use `express.Router()`.

### 🔴 Double route prefix
If `server.js` mounts at `/todos`, routes file uses `/` and `/:id` — NOT `/todos` again.

### 🔴 `express.json()` missing or in wrong position
Must be ABOVE your routes or `req.body` is `undefined`. Caused a crash on updateTodo.

### 🔴 `pool` imported as `pkg` but destructured as `pg`
```javascript
// ❌ WRONG
import pkg from "pg";
const { Pool } = pg;  // pg is not defined

// ✅ CORRECT
import pkg from "pg";
const { Pool } = pkg;
```

### 🔴 Querying database NAME instead of table NAME
`.env` has `DB_NAME=todo_app` (the database).
Your SQL queries target `todo_list` (the table). These are different things.
```javascript
// ❌ WRONG
pool.query("SELECT * FROM todo_app")

// ✅ CORRECT
pool.query("SELECT * FROM todo_list")
```

### 🔴 `result.rows` not `result`
PostgreSQL query results live in `.rows`:
```javascript
// ❌ WRONG
res.json(result)

// ✅ CORRECT
res.json(result.rows)       // array of rows
res.json(result.rows[0])    // single row
```

### 🔴 Missing `return` before error response
Without `return`, code keeps running after sending the error → "headers already sent" crash:
```javascript
// ❌ WRONG
if (index === -1) {
  res.status(404).json({ message: "Not found" })
}
// code keeps running here!

// ✅ CORRECT
if (index === -1) {
  return res.status(404).json({ message: "Not found" })
}
```

### 🔴 Truthy check instead of `!== undefined` for optional fields
`if (completed)` fails when value is `false` — always use `!== undefined` for optional updates.

---

## 📅 Day 1 — May 19, 2026

### What We Built
A Todo REST API with proper project structure, validation, error handling, and PostgreSQL connection.
Migrated from in-memory array to real PostgreSQL queries for `getAllTodos` and `createTodo`.

---

### Project Structure
```
todo-api/
├── server.js                  ← entry point, starts server, mounts routes
├── routes/
│   └── todos.js               ← defines route paths, points to controllers
├── controllers/
│   └── todoController.js      ← actual logic for each route
├── db.js                      ← PostgreSQL connection pool
├── .env                       ← credentials (never commit this)
├── .gitignore                 ← includes .env
└── package.json
```

---

### package.json Scripts
No need for `dotenv` package — Node 20+ handles `.env` natively:
```json
"scripts": {
  "start": "node --env-file=.env server.js",
  "dev": "node --watch --env-file=.env server.js"
}
```
`--watch` auto-restarts on file changes (like nodemon, built-in).

---

### Key Concepts Learned

**REST Routes — CRUD mapping**
| Method | URL | Action |
|--------|-----|--------|
| GET | /todos | Get all todos |
| GET | /todos/:id | Get one todo |
| POST | /todos | Create todo |
| PUT | /todos/:id | Update todo |
| DELETE | /todos/:id | Delete todo |

**Middleware order matters**
`express.json()` must come BEFORE routes or `req.body` will be undefined.

**Route parameters**
`:id` in URL → accessed via `req.params.id` (comes as string, use `parseInt`)

**Request body**
JSON sent by client → accessed via `req.body` (only works after `express.json()`)

**Status codes used**
- `200` — OK
- `201` — Created
- `400` — Bad Request (invalid input)
- `404` — Not Found
- `500` — Server Error (global handler)

**express.Router()**
Used in route files instead of `app`. Mounted in `server.js` with a prefix:
```javascript
app.use("/todos", todosRouter)  // server.js
router.get("/", getAllTodos)     // routes/todos.js — not /todos again
```

**Optional field updates**
Use `!== undefined` not truthy check — `if (completed !== undefined)` catches `false` values too.

**Input validation**
```javascript
if (title === undefined || title.trim() === "") {
  return res.status(400).json({ message: "title cannot be blank" });
}
```

**Global error handler** — goes at bottom of server.js, 4 params:
```javascript
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ message: "Oops! Something went wrong." });
});
```

**try/catch in controllers** — pass errors to global handler:
```javascript
export async function getAllTodos(req, res, next) {
  try {
    // logic
  } catch (err) {
    next(err);
  }
}
```

**PostgreSQL connection (db.js)**
```javascript
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || "5432"),
  max: 10,
  idleTimeoutMillis: 30000,
});

pool.on("connect", () => console.log("Database pool established."));
pool.on("error", (err) => console.error("Unexpected DB error", err));

export default pool;
```

**Database query patterns**
```javascript
// All rows
const result = await pool.query("SELECT * FROM todo_list");
result.rows

// Single row by id — always use $1 not string interpolation
const result = await pool.query("SELECT * FROM todo_list WHERE id = $1", [id]);
result.rows[0]

// Insert with RETURNING * to get the new row back
const result = await pool.query(
  "INSERT INTO todo_list (title, completed) VALUES ($1, $2) RETURNING *",
  [title, false]
);
result.rows[0]  // ← the newly created row with its id
```

**Parameterized queries** — always `$1`, never string interpolation (SQL injection risk):
```javascript
// ❌ NEVER
pool.query(`SELECT * FROM todo_list WHERE id = ${id}`)

// ✅ ALWAYS
pool.query("SELECT * FROM todo_list WHERE id = $1", [id])
```

**`RETURNING *` on INSERT/UPDATE**
Appending `RETURNING *` to INSERT or UPDATE returns the affected row automatically — no need for a second SELECT query.

---

### PostgreSQL Setup
```sql
CREATE DATABASE todo_app;
\c todo_app
CREATE TABLE todo_list (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE
);
\d todo_list   -- verify structure
```

**Verified schema:**
| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| id | integer | not null | auto increment |
| title | varchar(255) | not null | — |
| completed | boolean | not null | false |

---

### Instincts Picked Up Today
- Separate concerns early — routes, controllers, db each in own file
- Never hardcode credentials — always `.env`
- Always `.gitignore` your `.env`
- Middleware runs top to bottom — order is not optional
- Always `return` before error responses or code keeps running
- `!== undefined` vs truthy — know the difference
- `trim()` input before saving — catch sneaky blank spaces
- `result.rows[0]` for single row, `result.rows` for array
- `RETURNING *` saves you a second DB round trip

---

### My Notes
_(add your own notes here)_

---

## 📅 Day 2 — (date)

_(tomorrow's notes will go here)_
