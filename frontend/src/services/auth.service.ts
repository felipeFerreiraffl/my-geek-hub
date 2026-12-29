import { AuthSessionSchema, Login } from "@shared/schemas/auth.schema";
import { fetchApi } from "./helpers/api";
import { ROUTES } from "@/constants/api";

export const authService = {
  login: (payload: Login) =>
    fetchApi(ROUTES.auth.login, { method: "POST", body: payload, schema: AuthSessionSchema }),
  register: () => {},
  logout: () => {},
};
