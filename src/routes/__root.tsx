import Footer from "@/components/layout/Footer";
import NavBar from "@/components/layout/NavBar";
import type { AuthState } from "@/types/AuthState";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";

interface RouterContext {
  auth: AuthState;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <NavBar />
      <Outlet />
      <Footer />
    </>
  ),
});
