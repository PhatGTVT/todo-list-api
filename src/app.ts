import cors from "cors";
import express from "express";
import { errorHandler } from "./middlewares/error-handler";
import { authRouter } from "./routes/auth-routes";
import { todoRouter } from "./routes/todo-routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.use("/", authRouter);
app.use("/todos", todoRouter);

const demoError: any = 123;
void demoError;

app.use(errorHandler);