import { middlewareFn } from "@/utils/serverFn.js";
import { authLogger, databaseLogger } from "@/utils/logger.js";
import { LoginSchema, RegisterSchema } from "@shared/schemas/auth.schema.js";
import { UserUpdateSchema } from "@shared/schemas/user.schema.js";
import { z } from "zod";

const roleSchema = z.enum(["ADMIN", "USER"]).optional();

const userReqSchema = RegisterSchema.extend({ role: roleSchema });
const userUpdateReqSchema = UserUpdateSchema.extend({ role: roleSchema });

const validateBody = <T extends z.ZodType>(
  schema: T,
  logger: typeof databaseLogger,
  errorMessage: string,
) =>
  middlewareFn<{}, {}, z.infer<T>>((req, _, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      logger.error(errorMessage, result.error.message);
      return next({ status: 400 });
    }

    req.body = result.data;
    next();
  });

export const validateLogin = validateBody(LoginSchema, authLogger, "Invalid login");
export const validateRegister = validateBody(RegisterSchema, authLogger, "Invalid register");
export const validateUser = validateBody(userReqSchema, databaseLogger, "Invalid user");
export const validateUserUpdate = validateBody(
  userUpdateReqSchema,
  databaseLogger,
  "Invalid user update",
);
