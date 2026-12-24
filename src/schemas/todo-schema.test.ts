import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  createTodoSchema,
  listTodosQuerySchema,
  updateTodoSchema,
} from "./todo-schema";

describe("createTodoSchema", () => {
  test("cắt khoảng trắng ở tiêu đề và mô tả", () => {
    const result = createTodoSchema.parse({
      title: "  Mua sữa  ",
      description: "  Đi chợ  ",
    });
    assert.equal(result.title, "Mua sữa");
    assert.equal(result.description, "Đi chợ");
  });

  test("từ chối tiêu đề chỉ có khoảng trắng", () => {
    const result = createTodoSchema.safeParse({
      title: "   ",
      description: "Đi chợ",
    });
    assert.equal(result.success, false);
  });

  test("chấp nhận tiêu đề 120 ký tự, từ chối 121 ký tự", () => {
    const at120 = createTodoSchema.safeParse({
      title: "a".repeat(120),
      description: "x",
    });
    const at121 = createTodoSchema.safeParse({
      title: "a".repeat(121),
      description: "x",
    });
    assert.equal(at120.success, true);
    assert.equal(at121.success, false);
  });

  test("từ chối mô tả dài hơn 500 ký tự", () => {
    const result = createTodoSchema.safeParse({
      title: "Việc",
      description: "a".repeat(501),
    });
    assert.equal(result.success, false);
  });
});

describe("updateTodoSchema", () => {
  test("completed là tuỳ chọn", () => {
    const result = updateTodoSchema.safeParse({
      title: "Việc",
      description: "Mô tả",
    });
    assert.equal(result.success, true);
  });

  test("từ chối completed không phải boolean", () => {
    const result = updateTodoSchema.safeParse({
      title: "Việc",
      description: "Mô tả",
      completed: "true",
    });
    assert.equal(result.success, false);
  });
});

describe("listTodosQuerySchema", () => {
  test("dùng giá trị mặc định page 1 và limit 10", () => {
    const result = listTodosQuerySchema.parse({});
    assert.equal(result.page, 1);
    assert.equal(result.limit, 10);
  });

  test("đổi chuỗi trên URL thành số", () => {
    const result = listTodosQuerySchema.parse({ page: "2", limit: "5" });
    assert.equal(result.page, 2);
    assert.equal(result.limit, 5);
  });

  test("từ chối page nhỏ hơn 1", () => {
    assert.equal(listTodosQuerySchema.safeParse({ page: "0" }).success, false);
  });

  test("chấp nhận limit 100, từ chối limit 101", () => {
    assert.equal(
      listTodosQuerySchema.safeParse({ limit: "100" }).success,
      true
    );
    assert.equal(
      listTodosQuerySchema.safeParse({ limit: "101" }).success,
      false
    );
  });

  test("từ chối số thập phân ở page", () => {
    assert.equal(
      listTodosQuerySchema.safeParse({ page: "1.5" }).success,
      false
    );
  });

  test("completed chỉ nhận chuỗi true hoặc false", () => {
    assert.equal(
      listTodosQuerySchema.safeParse({ completed: "true" }).success,
      true
    );
    assert.equal(
      listTodosQuerySchema.safeParse({ completed: "yes" }).success,
      false
    );
  });
});