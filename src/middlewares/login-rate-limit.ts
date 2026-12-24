import { rateLimit } from "express-rate-limit";
import { RedisStore, type RedisReply } from "rate-limit-redis";
import { redis } from "../lib/redis";

const windowSeconds = Number(process.env.LOGIN_RATE_LIMIT_WINDOW_SECONDS ?? 900);
const maxAttempts = Number(process.env.LOGIN_RATE_LIMIT_MAX ?? 5);

export const loginRateLimit = rateLimit({
  windowMs: windowSeconds * 1000,
  limit: maxAttempts,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  passOnStoreError: true,
  store: new RedisStore({
    prefix: "rl:login:",
    sendCommand: (command: string, ...args: string[]) =>
      redis.call(command, ...args) as Promise<RedisReply>,
  }),
  handler: (_req, res) => {
    res.status(429).json({
      error: "Bạn đăng nhập sai quá nhiều lần, vui lòng thử lại sau",
    });
  },
});
