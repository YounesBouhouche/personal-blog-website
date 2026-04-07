import PostEditorPage from "@/pages/post-editor";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/posts/$id/edit")({
  beforeLoad: ({ context }) => {
    if (context.auth.user?.role !== "admin") {
      toast.error("Only admins can edit posts");
      throw redirect({ to: "/profile" });
    }
  },
  component: EditPostRouteComponent,
});

function EditPostRouteComponent() {
  const params = Route.useParams();
  return <PostEditorPage postId={params.id} />;
}
