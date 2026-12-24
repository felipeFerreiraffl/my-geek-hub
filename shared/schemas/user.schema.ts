import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const passwordSchema = z
  .string()
  .min(8)
  .regex(/^(?=.*[A-Z])(?=.*[0-9])/);

// Casing is kept for display; uniqueness and login ignore it
export const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(30)
  .regex(/^[a-zA-Z0-9_.-]+$/);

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
