import { db } from "@/config/db.js";
import { users as usersTable } from "@/db/drizzle/index.js";
import { NewUser, User } from "@/types/db.types.js";
import { toConflictError } from "@/utils/dbError.js";
import { eq } from "drizzle-orm";

const MAX_USERNAME_ATTEMPTS = 3;

const generateUsername = () => `geek_${crypto.randomUUID().slice(0, 8)}`;

export const findAllUsers = async (): Promise<User[]> => {
  const users = await db.query.users.findMany();
  return users;
};

export const findUserById = async (id: string): Promise<User | null> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id));

  return user ?? null;
};

export const createUser = async ({
  username,
  ...user
}: Omit<NewUser, "username"> & { username?: string }): Promise<User> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const [newUser] = await db
        .insert(usersTable)
        .values({ ...user, username: username ?? generateUsername() })
        .returning();

      return newUser;
    } catch (err: unknown) {
      // Only a generated username can be replaced; a chosen one is a conflict for the client
      const canRetry = !username && toConflictError(err)?.code === "USERNAME_TAKEN";
      if (!canRetry || attempt >= MAX_USERNAME_ATTEMPTS) throw err;
    }
  }
};

export const alterUser = async (
  id: string,
  user: Partial<User>,
): Promise<User> => {
  const [newUser] = await db
    .update(usersTable)
    .set(user)
    .where(eq(usersTable.id, id))
    .returning();

  return newUser;
};

export const deleteUserById = async (id: string): Promise<void> => {
  await db.delete(usersTable).where(eq(usersTable.id, id));
};

export const deleteAllUsers = async (): Promise<void> => {
  await db.delete(usersTable);
};
