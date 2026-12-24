import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { pool } from "../db/client";
import { redis } from "../lib/redis";
import { api, registerUser } from "./helpers";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

async function createTodo(token: string, title = "việc cần làm") {
  const res = await api()
    .post("/todos")
    .set(auth(token))
    .send({ title, description: "mô tả" });
  return res.body as { id: string };
}

describe("todos API", () => {
  it("không có token trả 401", async () => {
    const res = await api().get("/todos");
    assert.equal(res.status, 401);
  });

  it("tạo todo hợp lệ trả 201 và completed=false", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/todos")
      .set(auth(user.token))
      .send({ title: "học Supertest", description: "viết API test" });
    assert.equal(res.status, 201);
    assert.equal(res.body.title, "học Supertest");
    assert.equal(res.body.completed, false);
  });

  it("tạo todo thiếu title trả 400", async () => {
    const user = await registerUser();
    const res = await api()
      .post("/todos")
      .set(auth(user.token))
      .send({ description: "thiếu tiêu đề" });
    assert.equal(res.status, 400);
  });

  it("đọc todo của mình trả 200", async () => {
    const user = await registerUser();
    const todo = await createTodo(user.token);
    const res = await api().get(`/todos/${todo.id}`).set(auth(user.token));
    assert.equal(res.status, 200);
    assert.equal(res.body.id, todo.id);
  });

  it("user B đọc todo của user A trả 403", async () => {
    const a = await registerUser();
    const b = await registerUser();
    const todo = await createTodo(a.token);
    const res = await api().get(`/todos/${todo.id}`).set(auth(b.token));
    assert.equal(res.status, 403);
  });

  it("đọc todo không tồn tại trả 404", async () => {
    const user = await registerUser();
    const res = await api().get("/todos/khong-ton-tai").set(auth(user.token));
    assert.equal(res.status, 404);
  });

  it("PUT đổi completed thành true trả 200", async () => {
    const user = await registerUser();
    const todo = await createTodo(user.token);
    const res = await api()
      .put(`/todos/${todo.id}`)
      .set(auth(user.token))
      .send({ title: "việc cần làm", description: "mô tả", completed: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.completed, true);
  });

  it("DELETE trả 204", async () => {
    const user = await registerUser();
    const todo = await createTodo(user.token);
    const res = await api().delete(`/todos/${todo.id}`).set(auth(user.token));
    assert.equal(res.status, 204);
  });

  it("đọc lại todo sau khi xoá trả 404", async () => {
    const user = await registerUser();
    const todo = await createTodo(user.token);
    await api().delete(`/todos/${todo.id}`).set(auth(user.token));
    const res = await api().get(`/todos/${todo.id}`).set(auth(user.token));
    assert.equal(res.status, 404);
  });

  it("GET /todos?page=1&limit=2 phân trang đúng", async () => {
    const user = await registerUser();
    await createTodo(user.token, "một");
    await createTodo(user.token, "hai");
    await createTodo(user.token, "ba");
    const res = await api()
      .get("/todos?page=1&limit=2")
      .set(auth(user.token));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 2);
    assert.equal(res.body.total, 3);
    assert.equal(res.body.limit, 2);
  });

  it("GET /todos?completed=true chỉ trả todo đã hoàn thành", async () => {
    const user = await registerUser();
    const done = await createTodo(user.token, "đã xong");
    await createTodo(user.token, "chưa xong");
    await api()
      .put(`/todos/${done.id}`)
      .set(auth(user.token))
      .send({ title: "đã xong", description: "mô tả", completed: true });
    const res = await api()
      .get("/todos?completed=true")
      .set(auth(user.token));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1);
    assert.ok(res.body.data.every((t: { completed: boolean }) => t.completed));
  });
});

after(async () => {
  await pool.end();
  await redis.quit();
});