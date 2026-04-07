import { useContext } from "react";
import { AuthCtx } from "@/providers/AuthCtx";

export default function useAuthContext() {
  const ctx = useContext(AuthCtx);
  if (!ctx)
    throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}
