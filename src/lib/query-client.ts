import { QueryClient } from "@tanstack/react-query";

const STALE_TIME = 60_000;
const GC_TIME = 10 * 60_000;

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME,
        gcTime: GC_TIME,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

export const queryKeys = {
  company: ["company-context"] as const,
  students: ["students"] as const,
  auth: ["auth"] as const,
};
