import bcrypt from "bcrypt";
import { Router } from "express";
import { AppError } from "../errors/app-error";
import { signAccessToken } from "../lib/jwt";
import {
  formatZodErrors,
  loginSchema,
  registerSchema,
} from "../schemas/auth-schema";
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
  const token = signAccessToken({ sub: user.id, email: user.email });

  res.status(201).json({ token });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(
      400,
      "Dữ liệu đăng nhập không hợp lệ",
      formatZodErrors(parsed.error.issues)
    );
  }

  const { email, password } = parsed.data;
  const user = userStore.findByEmail(email);
  if (!user) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng");
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, "Email hoặc mật khẩu không đúng");
  }

  const token = signAccessToken({ sub: user.id, email: user.email });

  res.status(200).json({ token });
});