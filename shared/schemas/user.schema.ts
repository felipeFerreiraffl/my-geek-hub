import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

export const passwordSchema = z
  .string()
  .min(8, "Must have at least 8 characters")
  .regex(/^(?=.*[A-Z])(?=.*[0-9])/, "Must have an uppercase letter and a number");

// Casing is kept for display; uniqueness and login ignore it
export const usernameSchema = z
  .string()
  .trim()
  .min(3, "Must have at least 3 characters")
  .max(30, "Can't be longer than 30 characters")
  .regex(/^[a-zA-Z0-9_.-]+$/, "Can only have letters, numbers, dots, hyphens and underscores");

export const UserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: emailSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// Strict: unknown fields (id, createdAt...) are rejected instead of reaching the database
export const UserUpdateSchema = z.strictObject({
  username: usernameSchema.optional(),
  email: emailSchema.optional(),
  password: passwordSchema.optional(),
});

export type User = z.infer<typeof UserSchema>;
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
