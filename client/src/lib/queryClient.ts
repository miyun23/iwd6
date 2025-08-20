import { QueryClient, type QueryFunction } from "@tanstack/react-query";

// A simplified and more robust default query function.
// It joins the queryKey array to form the URL path.
const defaultQueryFn: QueryFunction = async ({ queryKey }) => {
  const path = (queryKey as string[]).join('/');
  
  const res = await fetch(path);

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Request failed for ${path}: ${res.status} ${errorText}`);
  }

  return res.json();
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Use our simplified fetcher as the default for all queries
      queryFn: defaultQueryFn,
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
