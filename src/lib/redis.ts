import "dotenv/config";
import { Redis } from "ioredis";

export const redis = new Redis(
  process.env.REDIS_URL ?? "redis://localhost:6380",
  { maxRetriesPerRequest: 1 }
);

redis.on("error", (error) => {
  console.error("Redis lỗi:", error.message);
});
