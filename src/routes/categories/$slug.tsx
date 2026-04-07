import CategoryPage from "@/pages/category";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/categories/$slug")({
  component: CategorySlugRouteComponent,
});

function CategorySlugRouteComponent() {
  const params = Route.useParams();
  return <CategoryPage slug={params.slug} />;
}
