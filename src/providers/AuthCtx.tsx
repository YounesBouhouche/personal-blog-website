import type { User } from "@/types/User";
import { createContext } from "react";

export interface AuthContext {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, user: User, refreshToken?: string | null) => void;
  logout: () => void;
}

export const AuthCtx = createContext<AuthContext | null>(null);
