import type { ReactNode } from "react";
import { Navigate, useRouterState } from "@tanstack/react-router";
import useAuthContext from "@/hooks/useAuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const auth = useAuthContext();
  const location = useRouterState({ select: (state) => state.location.href });

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" search={{ redirect: location }} />;
  }

  return <>{children}</>;
}
