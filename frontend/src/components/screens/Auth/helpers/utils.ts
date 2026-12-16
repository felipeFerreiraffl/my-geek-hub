import { AuthPhase } from "./types";

export const parseAuthPhase = (method: string | string[] | undefined): AuthPhase =>
  method === "register" ? "register" : "login";
