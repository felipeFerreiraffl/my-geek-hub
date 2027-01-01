import { REFRESH_COOKIE, ROUTES } from "@/constants/api";
import { TokenRefreshSchema } from "@shared/schemas/auth.schema";
import { fetchApi, FetchApiOptions } from "./api";
import { isApiRequestError } from "./classes";
import { session } from "./session";

let refreshing: Promise<string> | null = null;

const requestNewToken = async () => {
  const { accessToken } = await fetchApi(ROUTES.auth.refresh.path, {
    method: "POST",
    schema: TokenRefreshSchema,
  });

  session.set(accessToken);
  return accessToken;
};

export const refreshSession = async (): Promise<string> => {
  refreshing ??= (async () => navigator.locks.request(REFRESH_COOKIE, requestNewToken))().finally(
    () => (refreshing = null),
  );

  return refreshing;
};

export const fetchAuthApi = async <T>(
  path: string,
  { headers, ...options }: FetchApiOptions<T>,
) => {
  const send = (token: string) => {
    const authHeaders = new Headers(headers);
    authHeaders.set("Authorization", `Bearer ${token}`);

    return fetchApi(path, { ...options, headers: authHeaders });
  };

  const token = session.get() ?? (await refreshSession());

  try {
    return await send(token);
  } catch (err) {
    if (!isApiRequestError(err) || err.code !== "TOKEN_EXPIRED") throw err;

    const current = session.get();
    const newToken = current && current !== token ? current : await refreshSession();

    return send(newToken);
  }
};
