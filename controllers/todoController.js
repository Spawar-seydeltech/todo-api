// const todos = [
//   {
//     id: 1,
//     title: "Set up project repository",
//     completed: true,
//   },
//   {
//     id: 2,
//     title: "Design database schema",
//     completed: true,
//   },
//   {
//     id: 3,
//     title: "Create authentication API",
//     completed: false,
//   },
//   {
//     id: 4,
//     title: "Develop frontend dashboard",
//     completed: false,
//   },
//   {
//     id: 5,
//     title: "Write unit tests",
//     completed: false,
//   },
// ];

import pool from "../db.js";

export async function getAllTodos(req, res, next) {
  try {
    const result = await pool.query("SELECT * FROM todo_list");
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
}

export async function getTodoById(req, res, next) {
  try {
    const id = parseInt(req.params.id);

    const result = await pool.query("SELECT * FROM todo_list WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json({
      message: "Searched Successfully",
      todo: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

export async function createTodo(req, res, next) {
  try {
    const { title } = req.body;

    if (title === undefined || title.trim() === "") {
      return res.status(400).json({ message: "title cannot be blank" });
    }

    const result = await pool.query(
      "INSERT INTO todo_list (title, completed) VALUES ($1, false) RETURNING *",
      [title.trim()],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateTodo(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const { title, completed } = req.body;

    if (title !== undefined && title.trim() === "") {
      return res.status(400).json({ message: "title cannot be blank" });
    }

    const checkTodo = await pool.query(
      "SELECT * FROM todo_list WHERE id = $1",
      [id],
    );

    if (checkTodo.rows.length === 0) {
      return res.status(404).json({ message: "Todo not found" });
    }

    const currentTodo = checkTodo.rows[0];
    const updatedTitle = title !== undefined ? title.trim() : currentTodo.title;
    const updatedCompleted =
      completed !== undefined ? completed : currentTodo.completed;

    const result = await pool.query(
      "UPDATE todo_list SET title = $1, completed = $2 WHERE id = $3 RETURNING *",
      [updatedTitle, updatedCompleted, id],
    );

    res.status(200).json({
      message: "Updated Successfully",
      todo: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteTodo(req, res, next) {
  try {
    const id = parseInt(req.params.id);

    const result = await pool.query(
      "DELETE FROM todo_list WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json({
      message: "Deleted Successfully",
      deletedTodo: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}
