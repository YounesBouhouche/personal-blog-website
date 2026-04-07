import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { usePosts } from "@/hooks/usePosts";
import useAuthContext from "@/hooks/useAuthContext";

export default function DashboardPage() {
  const auth = useAuthContext();
  const postsQuery = usePosts({ authorId: auth.user?.id });
  const posts = postsQuery.data?.data || [];

  const totalPosts = posts.length;
  const totalComments = posts.reduce((sum, post) => sum + (post.comments_count || 0), 0);
  const totalViews = posts.reduce((sum, post) => sum + (post.views_count || 0), 0);

  return (
    <PageWrapper className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl">Dashboard</h1>
        {auth.user?.role === "admin" && (
        <Button asChild>
          <Link to="/dashboard/posts/new">New post</Link>
        </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Total posts</CardTitle></CardHeader>
          <CardContent className="text-3xl font-semibold">{totalPosts}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total comments</CardTitle></CardHeader>
          <CardContent className="text-3xl font-semibold">{totalComments}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total views</CardTitle></CardHeader>
          <CardContent className="text-3xl font-semibold">{totalViews}</CardContent>
        </Card>
      </div>

      {postsQuery.error ? (
        <ErrorState message={postsQuery.error.message} onRetry={() => void postsQuery.refetch()} />
      ) : posts.length === 0 ? (
        <EmptyState title="No posts yet" description="Create your first post from the dashboard." />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Posts management</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Comments</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id}>
                      <TableCell className="max-w-[240px] truncate">
                        <Link to="/posts/$slug" params={{ slug: String(post.slug) }} className="font-medium hover:underline">
                          {post.title}
                        </Link>
                      </TableCell>
                    <TableCell>{post.is_published ? "Published" : "Draft"}</TableCell>
                    <TableCell>{post.comments_count || 0}</TableCell>
                    <TableCell>{post.views_count || 0}</TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link to="/dashboard/posts/$id/edit" params={{ id: String(post.id) }}>Edit</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </PageWrapper>
  );
}
