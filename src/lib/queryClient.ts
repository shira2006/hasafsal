import { QueryClient } from "@tanstack/react-query";

/**
 * The cache for everything that comes from the server (benches, addresses).
 * Defaults for all queries:
 * - data counts as fresh for 30 seconds, then is refetched when it is used again, when the tab is shown again,
 *   and when the internet comes back (this replaces our own "reload when the tab resumes" code)
 * - one retry for a failed request, then the error is shown by the caller
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true, refetchOnReconnect: true },
  },
});
