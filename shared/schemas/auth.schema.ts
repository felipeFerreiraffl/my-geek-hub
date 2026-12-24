import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema, UserSchema } from "./user.schema.js";

// Login
export const LoginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: passwordSchema,
});

export type Login = z.infer<typeof LoginSchema>;

// Register
export const RegisterSchema = z.object({
  username: usernameSchema.optional(),
  email: emailSchema,
  password: passwordSchema,
});

export type Register = z.infer<typeof RegisterSchema>;

// Session (login and register response)
export const AuthSessionSchema = z.object({
  user: UserSchema,
  accessToken: z.string(),
});

export type AuthSession = z.infer<typeof AuthSessionSchema>;

// Token refresh
export const TokenRefreshSchema = z.object({
  accessToken: z.string(),
});

export type TokenRefresh = z.infer<typeof TokenRefreshSchema>;
