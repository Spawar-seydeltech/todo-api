import pool from "../db.js";

export async function getAllTodos(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      "SELECT * FROM todo_list WHERE user_id = $1",
      [userId],
    );
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
}

export async function getTodoById(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;

    const result = await pool.query(
      "SELECT * FROM todo_list WHERE id = $1 AND user_id = $2",
      [id, userId],
    );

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
    const userId = req.user.id;

    if (title === undefined || title.trim() === "") {
      return res.status(400).json({ message: "title cannot be blank" });
    }

    const result = await pool.query(
      "INSERT INTO todo_list (title, completed, user_id) VALUES ($1, false, $2) RETURNING *",
      [title.trim(), userId],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function updateTodo(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const { title, completed } = req.body;

    if (title !== undefined && title.trim() === "") {
      return res.status(400).json({ message: "title cannot be blank" });
    }

    const checkTodo = await pool.query(
      "SELECT * FROM todo_list WHERE id = $1 AND user_id = $2",
      [id, userId],
    );

    if (checkTodo.rows.length === 0) {
      return res.status(404).json({ message: "Todo not found" });
    }

    const currentTodo = checkTodo.rows[0];
    const updatedTitle = title !== undefined ? title.trim() : currentTodo.title;
    const updatedCompleted =
      completed !== undefined ? completed : currentTodo.completed;

    const result = await pool.query(
      "UPDATE todo_list SET title = $1, completed = $2 WHERE id = $3 AND user_id = $4 RETURNING *",
      [updatedTitle, updatedCompleted, id, userId],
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
    const userId = req.user.id;

    const result = await pool.query(
      "DELETE FROM todo_list WHERE id = $1 AND user_id = $2 RETURNING *",
      [id, userId],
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
