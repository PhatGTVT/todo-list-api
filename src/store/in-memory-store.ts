import { randomUUID } from "node:crypto";
import type { Todo } from "../types/models";

interface CreateTodoInput {
  userId: string;
  title: string;
  description: string;
}

type UpdateTodoPatch = Partial<Pick<Todo, "title" | "description" | "completed">>;

const todos: Todo[] = [];

export const todoStore = {
  findById(id: string): Todo | undefined {
    const todo = todos.find((item) => item.id === id);
    return todo ? { ...todo } : undefined;
  },

  findAllByUserId(userId: string): Todo[] {
    return todos
      .filter((todo) => todo.userId === userId)
      .map((todo) => ({ ...todo }));
  },

  create(input: CreateTodoInput): Todo {
    const now = new Date().toISOString();
    const todo: Todo = {
      id: randomUUID(),
      userId: input.userId,
      title: input.title,
      description: input.description,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    todos.push(todo);
    return { ...todo };
  },

  update(id: string, patch: UpdateTodoPatch): Todo | undefined {
    const todo = todos.find((item) => item.id === id);
    if (!todo) return undefined;

    if (patch.title !== undefined) todo.title = patch.title;
    if (patch.description !== undefined) todo.description = patch.description;
    if (patch.completed !== undefined) todo.completed = patch.completed;
    todo.updatedAt = new Date().toISOString();

    return { ...todo };
  },

  delete(id: string): boolean {
    const index = todos.findIndex((item) => item.id === id);
    if (index === -1) return false;
    todos.splice(index, 1);
    return true;
  },
};