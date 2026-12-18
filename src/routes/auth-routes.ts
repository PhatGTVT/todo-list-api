import bcrypt from "bcrypt";
import { Router } from "express";
import { AppError } from "../errors/app-error";
import { formatZodErrors, registerSchema } from "../schemas/auth-schema";
import { userStore } from "../store/in-memory-store";

export const authRouter = Router();

const BCRYPT_SALT_ROUNDS = 10;

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu đăng ký không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { name, email, password } = parsed.data;
  const existingUser = userStore.findByEmail(email);
  if (existingUser) {
    throw new AppError(409, "Email đã được sử dụng");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  const user = userStore.create({ name, email, passwordHash });

  res.status(201).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  });
});