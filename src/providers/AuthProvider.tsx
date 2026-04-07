import { type ReactNode } from "react";
import { useAtomValue } from "jotai";
import {
  accessTokenAtom,
  authUserAtom,
  isAuthenticatedAtom,
  refreshTokenAtom,
} from "@/store/atoms/auth.atoms";
import type { User } from "@/types/User";
import { jotaiStore } from "@/store/jotaiStore";
import { router } from "@/router";
import { AuthCtx } from "./AuthCtx";

export function AuthProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useAtomValue(isAuthenticatedAtom);
  const user = useAtomValue(authUserAtom);

  const login = (
    newToken: string,
    newUser: User,
    newRefreshToken?: string | null,
  ) => {
    jotaiStore.set(accessTokenAtom, newToken);
    jotaiStore.set(authUserAtom, newUser);
    if (newRefreshToken) {
      jotaiStore.set(refreshTokenAtom, newRefreshToken);
    } else {
      jotaiStore.set(refreshTokenAtom, null);
    }
  };

  const logout = () => {
    jotaiStore.set(accessTokenAtom, null);
    jotaiStore.set(authUserAtom, null);
    jotaiStore.set(refreshTokenAtom, null);
    void router.navigate({ to: "/login", search: { redirect: "/" } });
  };

  return <AuthCtx.Provider value={{ isAuthenticated, user, login, logout }}>{children}</AuthCtx.Provider>;
}
