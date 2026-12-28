import * as UserService from "@/api/users/users.service.js";
import { db } from "@/config/db.js";
import { REFRESH_EXPIRED_TIME } from "@/constants/numbers.js";
import { refreshTokens as refreshTokensTable, users as usersTable } from "@/db/drizzle/index.js";
import {
  createAccessToken,
  createRefreshToken,
  hashToken,
  verifyRefreshToken,
} from "@/libs/jwt.js";
import { RefreshToken, User } from "@/types/db.types.js";
import { hashPassword } from "@/utils/serverFn.js";
import bcrypt from "bcryptjs";
import { and, eq, lt, sql } from "drizzle-orm";

const issueTokens = async (user: Pick<User, "id" | "role">) => {
  const accessToken = await createAccessToken(user.id, user.role);
  const refreshToken = await createRefreshToken(user.id);

  // Leitura direta do mesmo token com hash
  const tokenHash = hashToken(refreshToken);
  const refreshTokenVal: RefreshToken = {
    id: crypto.randomUUID(),
    userId: user.id,
    tokenHash,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + REFRESH_EXPIRED_TIME),
  };

  // Drops this user's expired sessions while a new one is issued
  await db
    .delete(refreshTokensTable)
    .where(
      and(eq(refreshTokensTable.userId, user.id), lt(refreshTokensTable.expiresAt, new Date())),
    );
  await db.insert(refreshTokensTable).values(refreshTokenVal);

  return { accessToken, refreshToken };
};

const consumeToken = async (refreshToken: string) => {
  const [stored] = await db
    .delete(refreshTokensTable)
    .where(eq(refreshTokensTable.tokenHash, hashToken(refreshToken)))
    .returning();

  return stored ?? null;
};

export const login = async (identifier: string, password: string) => {
  // Usernames can't contain "@"; emails are stored in lowercase
  const normalized = identifier.toLowerCase();
  const matchesIdentifier = identifier.includes("@")
    ? eq(usersTable.email, normalized)
    : eq(sql`lower(${usersTable.username})`, normalized);
  const [user] = await db.select().from(usersTable).where(matchesIdentifier);

  if (!user) return null;

  const matchedPassword = await bcrypt.compare(password, user.password);
  if (!matchedPassword) return null;

  const { accessToken, refreshToken } = await issueTokens(user);

  return { user, accessToken, refreshToken };
};

export const register = async (email: string, password: string, username?: string) => {
  const newUser = await UserService.createUser({
    username,
    email,
    password: await hashPassword(password),
  });

  const { accessToken, refreshToken } = await issueTokens(newUser);

  return { newUser, accessToken, refreshToken };
};

export const refresh = async (refreshToken: string) => {
  const payload = await verifyRefreshToken(refreshToken);
  if (!payload.sub) return null;

  const stored = await consumeToken(refreshToken);
  if (!stored || stored.expiresAt < new Date()) return null;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.sub));

  if (!user) return null;

  const { accessToken: newAccessToken, refreshToken: newRefreshToken } = await issueTokens(user);

  return { newAccessToken, newRefreshToken };
};

export const logout = async (refreshToken: string): Promise<void> => {
  await consumeToken(refreshToken);
};
