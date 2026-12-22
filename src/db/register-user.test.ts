import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { eq } from "drizzle-orm";
import { db, pool } from "./client";
import { registerUserWithFirstTodo } from "./register-user";
import { todos, users } from "./schema";

after(async () => {
  await pool.end();
});

test("thành công thì ghi cả user lẫn todo", async () => {
  const email = `ok-${randomUUID()}@example.com`;

  const { user, todo } = await registerUserWithFirstTodo({
    name: "Test",
    email,
    passwordHash: "hash",
    firstTodoTitle: "Việc đầu tiên",
  });

  assert.equal(todo.userId, user.id);

  await db.delete(users).where(eq(users.id, user.id));
});

test("lỗi ở bước hai thì user ở bước một cũng không còn", async () => {
  const email = `rollback-${randomUUID()}@example.com`;
  const tooLongTitle = "x".repeat(201);

  await assert.rejects(
    registerUserWithFirstTodo({
      name: "Test",
      email,
      passwordHash: "hash",
      firstTodoTitle: tooLongTitle,
    }),
  );

  const leftoverUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email));
  const leftoverTodos = await db
    .select()
    .from(todos)
    .where(eq(todos.title, tooLongTitle));

  assert.equal(leftoverUsers.length, 0);
  assert.equal(leftoverTodos.length, 0);
});