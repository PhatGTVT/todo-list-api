import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../lib/jwt";
import { userStore } from "../store/in-memory-store";

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function getAuthUser(req: AuthenticatedRequest): AuthUser {
  if (!req.user) {
    throw new AppError(401, "Chưa đăng nhập");
  }
  return req.user;
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  void _res;

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Thiếu token xác thực");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new AppError(401, "Thiếu token xác thực");
  }

  const payload = verifyAccessToken(token);
  const user = userStore.findById(payload.sub);
  if (!user) {
    throw new AppError(401, "Người dùng không tồn tại hoặc token không hợp lệ");
  }

  req.user = { id: user.id, email: user.email };
  next();
}