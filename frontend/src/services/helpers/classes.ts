import { ApiError, ApiErrorCode } from "@shared/schemas/response.schema";

export class ApiRequestError extends Error implements ApiError {
  readonly success = false as const;
  readonly status: number;
  readonly code?: ApiErrorCode;

  constructor({ message, status, code }: Omit<ApiError, "success">, options?: ErrorOptions) {
    super(message, options);

    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export const isApiRequestError = (err: unknown): err is ApiRequestError =>
  err instanceof ApiRequestError;
