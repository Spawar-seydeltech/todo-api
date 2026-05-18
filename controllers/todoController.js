const todos = [
  {
    id: 1,
    title: "Set up project repository",
    completed: true,
  },
  {
    id: 2,
    title: "Design database schema",
    completed: true,
  },
  {
    id: 3,
    title: "Create authentication API",
    completed: false,
  },
  {
    id: 4,
    title: "Develop frontend dashboard",
    completed: false,
  },
  {
    id: 5,
    title: "Write unit tests",
    completed: false,
  },
];

export function getAllTodos(req, res) {
  res.json(todos);
}
export function getTodoById(req, res) {
  const id = parseInt(req.params.id);
  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }
  res
    .status(200)
    .json({ message: "Searched Successfully", todo: todos[index] });
}

export function createTodo(req, res) {
  const { title } = req.body;

  const newTodo = {
    id: todos.length + 1,
    title: title,
    completed: false,
  };
  todos.push(newTodo);

  res.status(201).json(newTodo);
}

export function updateTodo(req, res) {
  const id = parseInt(req.params.id);
  const { title, completed } = req.body;
  const index = todos.findIndex((todo) => todo.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }

  if (title !== undefined) {
    todos[index].title = title;
  }

  if (completed !== undefined) {
    todos[index].completed = completed;
  }

  res.status(200).json({ message: "Updated Successfully", todo: todos[index] });
}
export function deleteTodo(req, res) {
  const id = parseInt(req.params?.id);

  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Todo not found" });
  }
  const deleteTodo = todos.splice(index, 1)[0];
  res.status(200).json({ message: "Delete Successfully", deleteTodo });
}
