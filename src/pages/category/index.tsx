import { useState } from "react";
import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import Pagination from "@/components/shared/Pagination";
import PostCard from "@/components/shared/PostCard";
import PostSkeleton from "@/components/shared/PostSkeleton";
import { usePosts } from "@/hooks/usePosts";

interface CategoryPageProps {
  slug: string;
}

export default function CategoryPage({ slug }: CategoryPageProps) {
  const [page, setPage] = useState(1);
  const query = usePosts({ categorySlug: slug, page });

  return (
    <PageWrapper className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl">Category: {slug}</h1>
        <p className="text-sm text-muted-foreground">Posts filtered by this category.</p>
      </div>

      {query.isLoading ? (
        <PostSkeleton />
      ) : query.error ? (
        <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
      ) : (query.data?.data || []).length === 0 ? (
        <EmptyState title="No posts" description="No posts found in this category." />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {(query.data?.data || []).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <Pagination
            currentPage={query.data?.current_page || query.data?.meta?.current_page || 1}
            lastPage={query.data?.last_page || query.data?.meta?.last_page || 1}
            onPageChange={setPage}
          />
        </div>
      )}
    </PageWrapper>
  );
}
