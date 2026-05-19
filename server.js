import express from "express";
import todosRouter from "./routes/todos.js";
import pool from "./db.js";
const app = express();
const PORT = 3000;
app.use(express.json());
app.use("/todos", todosRouter);

app.use((err, req, res, next) => {
  console.error("Error stack:", err);
  res.status(500).json({ message: "Oops! Something went wrong." });
});
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
