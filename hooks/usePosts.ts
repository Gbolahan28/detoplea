import { useQuery } from "@tanstack/react-query";
import { getPosts } from "../lib/api/wp";

interface UsePostsParams {
  per_page?: number;
  page?: number;
  search?: string;
}

export const usePosts = ({
  per_page = 10,
  page = 1,
  search = "",
}: UsePostsParams = {}) => {
  return useQuery({
    queryKey: ["posts", { per_page, page, search }],

    queryFn: () =>
      getPosts({
        per_page,
        page,
        search,
      }),

    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};
