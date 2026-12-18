import cors from "cors";
import express from "express";
import { errorHandler } from "./middlewares/error-handler";
import { authRouter } from "./routes/auth-routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRouter);

app.use(errorHandler);