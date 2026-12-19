import { z } from "zod";

export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Tiêu đề không được để trống")
    .max(120, "Tiêu đề tối đa 120 ký tự"),
  description: z
    .string()
    .trim()
    .min(1, "Mô tả không được để trống")
    .max(500, "Mô tả tối đa 500 ký tự"),
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Tiêu đề không được để trống")
    .max(120, "Tiêu đề tối đa 120 ký tự"),
  description: z
    .string()
    .trim()
    .min(1, "Mô tả không được để trống")
    .max(500, "Mô tả tối đa 500 ký tự"),
  completed: z.boolean().optional(),
});

export const listTodosQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Trang phải là số nguyên")
    .min(1, "Trang tối thiểu là 1")
    .default(1),
  limit: z.coerce
    .number()
    .int("Giới hạn phải là số nguyên")
    .min(1, "Giới hạn tối thiểu là 1")
    .max(100, "Giới hạn tối đa là 100")
    .default(10),
  completed: z.enum(["true", "false"]).optional(),
  search: z.string().trim().optional(),
});