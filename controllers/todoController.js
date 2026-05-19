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
export function getTodoById(req, res) {
  try {
    const id = parseInt(req.params.id);
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Todo not found" });
    }
    res
      .status(200)
      .json({ message: "Searched Successfully", todo: todos[index] });
  } catch (err) {
    next(err);
  }
}

export function createTodo(req, res, next) {
  try {
    const { title } = req.body;

    if (title === undefined || title.trim() === "") {
      return res.status(400).json({ message: "title cannot be blank" });
    }

    const newTodo = {
      id: todos.length + 1,
      title: title.trim(),
      completed: false,
    };
    todos.push(newTodo);

    res.status(201).json(newTodo);
  } catch (err) {
    next(err);
  }
}

export function updateTodo(req, res) {
  try {
    const id = parseInt(req.params.id);
    const { title, completed } = req.body;
    const index = todos.findIndex((todo) => todo.id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Todo not found" });
    }

    if (title !== undefined) {
      if (title.trim() === "") {
        return res.status(400).json({ message: "title cannot be blank" });
      }
      todos[index].title = title.trim();
    }

    if (completed !== undefined) {
      todos[index].completed = completed;
    }

    res
      .status(200)
      .json({ message: "Updated Successfully", todo: todos[index] });
  } catch (err) {
    next(err);
  }
}

export function deleteTodo(req, res) {
  try {
    const id = parseInt(req.params?.id);

    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) {
      return res.status(404).json({ message: "Todo not found" });
    }
    const deleteTodo = todos.splice(index, 1)[0];
    res.status(200).json({ message: "Delete Successfully", deleteTodo });
  } catch (err) {
    next(err);
  }
}
