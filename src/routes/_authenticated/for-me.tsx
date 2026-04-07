import ForMePage from "@/pages/for-me";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/for-me")({
  component: ForMePage,
});