import { ErrorType } from "@/types/status.types.js";
import { ApiErrorCode } from "@shared/schemas/response.schema.js";
import { DrizzleQueryError } from "drizzle-orm/errors";
import postgres from "postgres";

const UNIQUE_VIOLATION = "23505";

const CONSTRAINT_CODES: Record<string, ApiErrorCode> = {
  users_email_unique: "EMAIL_TAKEN",
  users_username_unique: "USERNAME_TAKEN",
};

// Returns null when the error isn't a unique constraint violation
export const toConflictError = (err: unknown): Pick<ErrorType, "status" | "code"> | null => {
  const cause = err instanceof DrizzleQueryError ? err.cause : err;

  if (!(cause instanceof postgres.PostgresError) || cause.code !== UNIQUE_VIOLATION) return null;

  return { status: 409, code: CONSTRAINT_CODES[cause.constraint_name ?? ""] };
};
