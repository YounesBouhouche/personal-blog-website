import PostDetailPage from "@/pages/post-detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/posts/$slug")({
  component: PostSlugRouteComponent,
});

function PostSlugRouteComponent() {
  const params = Route.useParams();
  return <PostDetailPage slug={params.slug} />;
}
