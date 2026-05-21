import express from "express";
import {
  getAllTodos,
  getTodoById,
  createTodo,
  deleteTodo,
  updateTodo,
} from "../controllers/todoController.js";
import { authenticateToken } from "../middleware/auth.js";
const router = express.Router();
router.use(authenticateToken);
router.get("/", getAllTodos);
router.get("/:id", getTodoById);
router.post("/", createTodo);
router.delete("/:id", deleteTodo);
router.put("/:id", updateTodo);

export default router;
