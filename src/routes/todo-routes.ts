import { Router } from "express";
import { AppError } from "../errors/app-error";
import {
  getAuthUser,
  requireAuth,
  type AuthenticatedRequest,
} from "../middlewares/require-auth";
import { formatZodErrors } from "../schemas/auth-schema";
import { createTodoSchema, updateTodoSchema, listTodosQuerySchema } from "../schemas/todo-schema";
import { todoStore } from "../store/in-memory-store";

export const todoRouter = Router();

todoRouter.use(requireAuth);

todoRouter.post("/", (req: AuthenticatedRequest, res) => {
  const parsed = createTodoSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu todo không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const user = getAuthUser(req);
  const todo = todoStore.create({
    userId: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
  });

  res.status(201).json({
    id: todo.id,
    title: todo.title,
    description: todo.description,
    completed: todo.completed,
  });
});

todoRouter.get("/:id", (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const todo = todoStore.findById(id);
  if (!todo) {
    throw new AppError(404, "Không tìm thấy todo");
  }

  const user = getAuthUser(req);
  if (todo.userId !== user.id) {
    throw new AppError(403, "Bạn không có quyền truy cập todo này");
  }

  res.status(200).json({
    id: todo.id,
    title: todo.title,
    description: todo.description,
    completed: todo.completed,
  });
});

todoRouter.put("/:id", (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const existingTodo = todoStore.findById(id);
  if (!existingTodo) {
    throw new AppError(404, "Không tìm thấy todo");
  }

  const user = getAuthUser(req);
  if (existingTodo.userId !== user.id) {
    throw new AppError(403, "Bạn không có quyền sửa todo này");
  }

  const parsed = updateTodoSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu cập nhật todo không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const updated = todoStore.update(id, parsed.data);
  if (!updated) {
    throw new AppError(404, "Không tìm thấy todo");
  }

  res.status(200).json({
    id: updated.id,
    title: updated.title,
    description: updated.description,
    completed: updated.completed,
  });
});

todoRouter.delete("/:id", (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const existingTodo = todoStore.findById(id);
  if (!existingTodo) {
    throw new AppError(404, "Không tìm thấy todo");
  }

  const user = getAuthUser(req);
  if (existingTodo.userId !== user.id) {
    throw new AppError(403, "Bạn không có quyền xóa todo này");
  }

  todoStore.delete(id);
  res.status(204).send();
});

todoRouter.get("/", (req: AuthenticatedRequest, res) => {
  const parsed = listTodosQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Tham số truy vấn không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const user = getAuthUser(req);
  const { page, limit, completed, search } = parsed.data;

  let items = todoStore.findAllByUserId(user.id);

  if (completed !== undefined) {
    const targetCompleted = completed === "true";
    items = items.filter((todo) => todo.completed === targetCompleted);
  }

  if (search) {
    const keyword = search.toLowerCase();
    items = items.filter(
      (todo) =>
        todo.title.toLowerCase().includes(keyword) ||
        todo.description.toLowerCase().includes(keyword)
    );
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const data = items.slice(start, start + limit).map((todo) => ({
    id: todo.id,
    title: todo.title,
    description: todo.description,
    completed: todo.completed,
  }));

  res.status(200).json({
    data,
    page,
    limit,
    total,
  });
});