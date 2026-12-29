import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema, UserSchema } from "./user.schema";

// Login
export const LoginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
});

export type Login = z.infer<typeof LoginSchema>;

// Register
export const RegisterSchema = z.object({
  username: usernameSchema.optional(),
  email: emailSchema,
  password: passwordSchema,
});

export const RegisterFormSchema = RegisterSchema.extend({
  username: z
    .literal("")
    .transform(() => undefined)
    .or(RegisterSchema.shape.username),
  confirmPassword: z.string().min(1, "Confirm your password"),
}).refine((vals) => vals.password === vals.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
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
