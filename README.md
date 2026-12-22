Todo List API (Chặng 3)

## Cài đặt & Chạy local
1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Tạo file `.env` từ `.env.example` và điền giá trị `PORT`, `JWT_SECRET`.
3. Chạy docker compose up -d --wait rồi npm run db:migrate.
4. Chạy server ở chế độ dev:
   ```bash
   npm run dev
   ```

## Danh sách API
- `POST /register` — Đăng ký tài khoản, trả về JWT `token`
- `POST /login` — Đăng nhập, trả về JWT `token`
- `POST /todos` — Tạo todo mới (cần Bearer token)
- `GET /todos?page=1&limit=10` — Lấy danh sách todo có phân trang & lọc (`completed`, `search`)
- `GET /todos/:id` — Xem chi tiết todo theo `id`
- `PUT /todos/:id` — Cập nhật todo theo `id`
- `DELETE /todos/:id` — Xóa todo theo `id` (trả `204 No Content`)

## Kiểm tra gitleaks
PS D:\2_MONBACK\it-training-main\00-BaiTap\FullStack\todo-list-api> gitleaks detect --verbose

    ○
    │╲
    │ ○
    ○ ░
    ░    gitleaks

11:46AM INF 23 commits scanned.
11:46AM INF scanned ~269093 bytes (269.09 KB) in 315ms
11:46AM INF no leaks found

## Bảng bốn lệnh `curl` và mã trả về (`401`, `403`, `404`, `409`)

| Mã trả về | Tình huống | Lệnh `curl` | Kết quả trả về |
| :--- | :--- | :--- | :--- |
| **401 Unauthorized** | Chưa đăng nhập (thiếu token) | `curl.exe --% -i http://localhost:3000/todos` | `HTTP/1.1 401 Unauthorized` — `{"error":"Thiếu token xác thực"}` |
| **403 Forbidden** | User B truy cập todo của User A | `curl.exe --% -i http://localhost:3000/todos/536da930-11b4-4709-8113-2f8920596e29 -H "Authorization: Bearer <TOKEN_USER_B>"` | `HTTP/1.1 403 Forbidden` — `{"error":"Bạn không có quyền truy cập todo này"}` |
| **404 Not Found** | Todo không tồn tại | `curl.exe --% -i http://localhost:3000/todos/khong-ton-tai -H "Authorization: Bearer <TOKEN_USER_A>"` | `HTTP/1.1 404 Not Found` — `{"error":"Không tìm thấy todo"}` |
| **409 Conflict** | Đăng ký trùng email đã tồn tại | `curl.exe --% -i -X POST http://localhost:3000/register -H "Content-Type: application/json" -d "{\"name\":\"User A\",\"email\":\"a@example.com\",\"password\":\"MatKhau123\"}"` | `HTTP/1.1 409 Conflict` — `{"error":"Email đã được sử dụng"}` |