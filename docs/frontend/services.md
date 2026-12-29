# Frontend services

Explanation of how the frontend calls the backend: what `fetchApi` does, why it is built this way, and how the services use it.

## Shape

```txt
component → hook (TanStack Query) → service → fetchApi → /api/* (Next.js rewrite) → backend
```

| Layer      | Responsibility                                                       | Knows about               |
| ---------- | -------------------------------------------------------------------- | ------------------------- |
| Hook       | Loading, error, cache and what happens after the answer.             | React, TanStack Query     |
| Service    | Which route to call, with which method, payload and schema.          | Routes, `shared/` schemas |
| `fetchApi` | Sends the request, validates the answer and standardizes the errors. | HTTP, Zod                 |

```txt
src/
├── constants/api.ts        API_BASE_PATH and ROUTES
└── services/
    ├── auth.service.ts     authService: one file per topic
    └── helpers/
        ├── api.ts          fetchApi
        └── classes.ts      ApiRequestError, isApiRequestError
```

## `fetchApi`

The only place of the frontend that calls `fetch` for the backend. It returns the `data` of the answer, already validated and typed, or throws an `ApiRequestError`.

```ts
fetchApi(path, { schema, body, headers, method, ...options });
```

| Option       | Description                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| `schema`     | Zod schema of the `data` in the answer. Required: it validates the answer and defines the return type. |
| `body`       | Payload as a plain value. `fetchApi` turns it into JSON.                                               |
| `method`     | `GET` by default.                                                                                      |
| `headers`    | Extra headers, such as `Authorization`.                                                                |
| `...options` | Any other native `fetch` option (`signal`, `cache`, etc).                                              |

### Steps

1. Builds the headers, and adds `Content-Type` only when there is a body.
2. Sends the request to `/api` + `path`. If there is no answer at all, throws an error with status `0`.
3. Reads the JSON. An invalid or empty one becomes `null`, so it fails in the validations below instead of throwing a raw `SyntaxError`.
4. On an error status, throws the error sent by the backend.
5. On success, validates the envelope with the schema and returns only its `data`.

### Why it is built this way

**The type comes from the schema.** `T` is the type of the data, inferred from `schema: ZodType<T>`. The caller never writes the type by hand, so it can't differ from what is validated.

```ts
export const fetchApi = async <T>(
  path: string,
  { schema, ... }: FetchApiOptions<T>,
): Promise<T> => { ... };
```

`T` isn't `T extends z.ZodType`: that would make `T` the schema itself, not the data it describes.

**`body` is `unknown`.** The native `body` only accepts formats ready to send (string, `FormData`, etc). It is removed with `Omit<RequestInit, "body">` and declared again, so services can pass a plain object.

**`...options` comes first in `fetch`.** The values after it win, so `method`, `headers` and `body` are always the ones prepared by `fetchApi`.

**Headers go through `new Headers()`.** The native `headers` can be an object, a list or a `Headers` instance. The constructor accepts all of them, so the headers of the caller are kept when `Content-Type` is added.

**The envelope is opened here.** The backend answers `{ success, status, message, data }`. `apiResponse(schema)` validates all of it, and only `data` is returned. Services pass the schema of the **data**, never of the envelope.

**`safeParse` instead of `parse`.** `parse` throws a `ZodError`. `safeParse` returns the result, so the failure can be thrown as an `ApiRequestError`, like every other error.

### Errors

`fetch` only rejects when there is no answer: a 401 or a 500 is a normal answer for it. That is why `res.ok` is checked, and why every failure becomes an `ApiRequestError`:

| Case                                  | `status`                 | `message`                            | `code`                                    |
| ------------------------------------- | ------------------------ | ------------------------------------ | ----------------------------------------- |
| No answer (network, canceled request) | `0`                      | `Network error`                      | —                                         |
| Error in the backend format           | Sent by the backend      | Sent by the backend (`UNAUTHORIZED`) | When the backend sends it (`EMAIL_TAKEN`) |
| Error in another format               | HTTP status              | HTTP status text                     | —                                         |
| Success with an unexpected format     | HTTP status (e.g. `200`) | `Unexpected response format`         | —                                         |

- Use `status` and `code` to decide what to do. `message` is a generic text of the status, not a text for the user.
- The original error of the first and last cases is kept in `cause`.
- `types/react-query.d.ts` registers `ApiRequestError` as the default error of TanStack Query, so `error` is already typed in every hook.

### Why `/api`

The browser calls `/api/*` on the frontend itself, and the `rewrites` of `next.config.ts` forward it to `MGH_API_URL`. The backend URL stays out of the client code, and the refresh cookie belongs to the same origin as the app.

Because the path is relative, `fetchApi` only works in the browser: `fetch` on the server needs an absolute URL.

## Services

A service groups the requests of one topic of the API. Each one is an object named `<topic>Service`, in `services/<topic>.service.ts`, with one function per route:

```ts
// services/auth.service.ts
export const authService = {
  login: (payload: Login) =>
    fetchApi(ROUTES.auth.login, { method: "POST", body: payload, schema: AuthSessionSchema }),
};
```

Rules:

- **Only `fetchApi`.** A service never calls `fetch` directly, so every request has the same validation and errors.
- **No TanStack Query, React or other libraries.** A service is a plain function that returns a promise. Cache, loading and callbacks belong to the hook.
- **No error handling.** The `ApiRequestError` goes up to the hook, which knows what to show.
- **Paths come from `ROUTES`** (`constants/api.ts`), without `/api`: `fetchApi` already adds it.
- **Payload types and schemas come from `@shared/*`**, the same contract the backend validates.

**Why one object per topic?** The call says where it belongs (`authService.login`), one import brings the whole topic, and names can repeat between topics without conflict.

**Why no TanStack Query?** The same function works in a mutation, in a query or in a simple `await`. The library can change without touching the requests.

### Protected routes

Routes with authentication receive the access token in the `Authorization` header:

```ts
headers: {
  Authorization: `Bearer ${accessToken}`;
}
```

Login doesn't use it: the access token is part of its **answer**. The refresh token is never handled by the code, since it is an `httpOnly` cookie sent by the browser.

### Using a service

The service is passed to TanStack Query in a hook, never called in the markup. A hook used by one screen lives in its `helpers/` (see [Screen helpers](convention.md#screen-helpers)):

```ts
const login = useMutation({ mutationFn: authService.login });
```

### Adding a request

1. Create the payload and answer schemas in `shared/`, if they don't exist.
2. Add the path to `ROUTES`.
3. Add the function to the service of the topic, or create `services/<topic>.service.ts`.
4. Use it in a hook.

## Next reads

- [architecture.md](architecture.md) — how the frontend is organized.
- [convention.md](convention.md) — naming and how to create new files.
- [Backend conventions](../backend/convention.md) — how the backend builds its answers and errors.
