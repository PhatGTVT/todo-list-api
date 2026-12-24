import { and, asc, count, eq, ilike, or } from "drizzle-orm";
import { db } from "./client";
import { todos } from "./schema";

export type DbTodo = typeof todos.$inferSelect;

interface CreateTodoInput {
  userId: string;
  title: string;
  description: string;
}

interface UpdateTodoInput {
  title: string;
  description: string;
  completed?: boolean;
}

interface ListTodosInput {
  userId: string;
  page: number;
  limit: number;
  completed?: boolean;
  search?: string;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function escapeLike(keyword: string): string {
  return keyword.replace(/[\\%_]/g, "\\$&");
}

export async function createTodo(input: CreateTodoInput): Promise<DbTodo> {
  const [todo] = await db.insert(todos).values(input).returning();
  return todo;
}

export async function findTodoById(id: string): Promise<DbTodo | undefined> {
  if (!UUID_PATTERN.test(id)) return undefined;

  const [todo] = await db
    .select()
    .from(todos)
    .where(eq(todos.id, id))
    .limit(1);
  return todo;
}

export async function updateTodo(
  id: string,
  input: UpdateTodoInput
): Promise<DbTodo | undefined> {
  const [todo] = await db
    .update(todos)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(todos.id, id))
    .returning();
  return todo;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const deleted = await db
    .delete(todos)
    .where(eq(todos.id, id))
    .returning({ id: todos.id });
  return deleted.length > 0;
}

export async function listTodos(
  input: ListTodosInput
): Promise<{ items: DbTodo[]; total: number }> {
  const keyword = input.search ? `%${escapeLike(input.search)}%` : undefined;

  const where = and(
    eq(todos.userId, input.userId),
    input.completed === undefined
      ? undefined
      : eq(todos.completed, input.completed),
    keyword
      ? or(ilike(todos.title, keyword), ilike(todos.description, keyword))
      : undefined
  );

  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(todos)
      .where(where)
      .orderBy(asc(todos.createdAt), asc(todos.id))
      .limit(input.limit)
      .offset((input.page - 1) * input.limit),
    db.select({ total: count() }).from(todos).where(where),
  ]);

  return { items, total };
}