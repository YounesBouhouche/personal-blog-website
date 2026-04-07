import useQueryFetch from "@/hooks/useQueryFetch";
import type { User } from "@/types";

export function useProfile() {
  return useQueryFetch<User>({
    endpoint: "me",
    queryKey: ["profile"],
    map: (payload) => (payload as User) || ({ id: "", name: "Unknown", email: "" } as User),
  });
}
