import { db } from "./client";
import { todos, users } from "./schema";

interface RegisterInput {
  name: string;
  email: string;
  passwordHash: string;
  firstTodoTitle: string;
}

export async function registerUserWithFirstTodo(input: RegisterInput) {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
      })
      .returning();

    const [todo] = await tx
      .insert(todos)
      .values({ userId: user.id, title: input.firstTodoTitle })
      .returning();

    return { user, todo };
  });
}