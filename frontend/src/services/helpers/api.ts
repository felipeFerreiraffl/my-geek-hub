import { API_BASE_PATH } from "@/constants/api";
import { ApiErrorSchema, apiResponse } from "@shared/schemas/response.schema";
import { ZodType } from "zod";
import { ApiRequestError } from "./classes";

export interface FetchApiOptions<T> extends Omit<RequestInit, "body"> {
  schema: ZodType<T>;
  body?: unknown;
}

export const fetchApi = async <T>(
  path: string,
  { schema, body, headers, method = "GET", ...options }: FetchApiOptions<T>,
): Promise<T> => {
  const noBody = body === undefined;

  const reqHeaders = new Headers(headers);
  if (!noBody) reqHeaders.set("Content-Type", "application/json");

  const res = await fetch(`${API_BASE_PATH}${path}`, {
    ...options,
    method,
    headers: reqHeaders,
    body: noBody ? undefined : JSON.stringify(body),
  }).catch((err) => {
    throw new ApiRequestError({ status: 0, message: "Network error" }, { cause: err });
  });

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const error = ApiErrorSchema.safeParse(json);
    throw new ApiRequestError(
      error.success ? error.data : { status: res.status, message: res.statusText },
    );
  }

  const result = apiResponse(schema).safeParse(json);
  if (!result.success) {
    throw new ApiRequestError(
      { status: res.status, message: "Unexpected response format" },
      { cause: result.error },
    );
  }

  return result.data.data;
};
