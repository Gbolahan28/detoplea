import { useQuery } from "@tanstack/react-query";
import { getPost } from "../lib/api/wp";

export const usePost = (slug: string) => {
  return useQuery({
    queryKey: ["post", slug],
    enabled: Boolean(slug),

    queryFn: () => getPost(slug),

    staleTime: 60 * 1000,
    retry: false,
    refetchOnWindowFocus: true,
  });
};
