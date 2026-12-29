import { ApiRequestError } from "@/services/helpers/classes";

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiRequestError;
  }
}
