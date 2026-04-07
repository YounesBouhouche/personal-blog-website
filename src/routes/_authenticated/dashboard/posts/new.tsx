import PostEditorPage from "@/pages/post-editor";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/posts/new")({
  beforeLoad: ({ context }) => {
    if (context.auth.user?.role !== "admin") {
      toast.error("Only admins can create posts");
      throw redirect({ to: "/profile" });
    }
  },
  component: () => <PostEditorPage />,
});
