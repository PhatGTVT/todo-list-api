import { expect, test } from "@playwright/test";

test("luồng E2E: đăng ký, tạo, xem, cập nhật và xóa todo", async ({
  request,
}) => {
  const uniqueEmail = `e2e-${Date.now()}@example.com`;

  // 1. Đăng ký tài khoản mới
  const registerRes = await request.post("/register", {
    data: {
      name: "E2E User",
      email: uniqueEmail,
      password: "Password123!",
    },
  });
  expect(registerRes.status()).toBe(201);
  const { token } = (await registerRes.json()) as { token: string };
  expect(token).toBeTruthy();

  const authHeaders = { Authorization: `Bearer ${token}` };

  // 2. Tạo một todo mới
  const createRes = await request.post("/todos", {
    headers: authHeaders,
    data: {
      title: "Học Playwright E2E",
      description: "Chạy đủ một vòng CRUD qua HTTP thật",
    },
  });
  expect(createRes.status()).toBe(201);
  const created = (await createRes.json()) as {
    id: string;
    title: string;
    completed: boolean;
  };
  expect(created.title).toBe("Học Playwright E2E");
  expect(created.completed).toBe(false);

  // 3. Lấy danh sách kiểm tra todo vừa tạo có mặt
  const listRes = await request.get("/todos?page=1&limit=10", {
    headers: authHeaders,
  });
  expect(listRes.status()).toBe(200);
  const listBody = (await listRes.json()) as {
    data: Array<{ id: string }>;
    total: number;
  };
  expect(listBody.total).toBe(1);
  expect(listBody.data[0]?.id).toBe(created.id);

  // 4. Cập nhật todo sang completed = true
  const updateRes = await request.put(`/todos/${created.id}`, {
    headers: authHeaders,
    data: {
      title: "Học Playwright E2E",
      description: "Đã hoàn thành",
      completed: true,
    },
  });
  expect(updateRes.status()).toBe(200);
  const updated = (await updateRes.json()) as { completed: boolean };
  expect(updated.completed).toBe(true);

  // 5. Xóa todo và kiểm tra GET lại ra 404
  const deleteRes = await request.delete(`/todos/${created.id}`, {
    headers: authHeaders,
  });
  expect(deleteRes.status()).toBe(204);

  const getAfterDelete = await request.get(`/todos/${created.id}`, {
    headers: authHeaders,
  });
  expect(getAfterDelete.status()).toBe(404);
});