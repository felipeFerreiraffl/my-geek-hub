import { environmentManager, QueryClient } from "@tanstack/react-query";

let browserQueryClient: QueryClient | undefined = undefined;

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: (failureCount, err) => {
          if ((err.status >= 500 || err.status === 0) && failureCount < 3) {
            return true;
          }

          return false;
        },
      },
    },
  });

export const getQueryClient = () => {
  if (environmentManager.isServer()) {
    return makeQueryClient();
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient();

    return browserQueryClient;
  }
};
