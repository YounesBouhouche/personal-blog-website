import SavedPage from "@/pages/saved";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/saved")({
  component: SavedPage,
});