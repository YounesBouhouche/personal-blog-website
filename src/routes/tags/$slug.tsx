import TagPage from "@/pages/tag";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tags/$slug")({
  component: TagSlugRouteComponent,
});

function TagSlugRouteComponent() {
  const params = Route.useParams();
  return <TagPage slug={params.slug} />;
}
