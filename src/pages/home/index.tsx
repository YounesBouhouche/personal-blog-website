import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import PageWrapper from "@/components/layout/PageWrapper";
import Sidebar from "@/components/layout/Sidebar";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import FeaturedPostCard from "@/components/shared/FeaturedPostCard";
import HomePageSkeleton from "@/components/shared/HomePageSkeleton";
import Pagination from "@/components/shared/Pagination";
import PostCard from "@/components/shared/PostCard";
import { usePosts } from "@/hooks/usePosts";
import { useCategories } from "@/hooks/useCategories";
import useAuthContext from "@/hooks/useAuthContext";
import CategoryLink from "@/components/shared/CategoryLink";

export default function HomePage() {
  const [page, setPage] = useState(1);
  const postsQuery = usePosts({ page });
  const categoriesQuery = useCategories();
  const { isAuthenticated } = useAuthContext();

  const posts = postsQuery.data?.data || [];
  const featuredPosts = posts.slice(0, 3);
  const [selectedFeaturedIndex, setSelectedFeaturedIndex] = useState(0);
  const [featuredEmblaRef, featuredEmblaApi] = useEmblaCarousel({
    loop: featuredPosts.length > 1,
    align: "center",
    containScroll: false,
  });

  const onFeaturedSelect = useCallback(() => {
    if (!featuredEmblaApi) return;
    setSelectedFeaturedIndex(featuredEmblaApi.selectedScrollSnap());
  }, [featuredEmblaApi]);

  useEffect(() => {
    if (!featuredEmblaApi) return;
    featuredEmblaApi.on("select", onFeaturedSelect);
    featuredEmblaApi.on("reInit", onFeaturedSelect);

    return () => {
      featuredEmblaApi.off("select", onFeaturedSelect);
      featuredEmblaApi.off("reInit", onFeaturedSelect);
    };
  }, [featuredEmblaApi, onFeaturedSelect]);

  useEffect(() => {
    if (!featuredEmblaApi || featuredPosts.length <= 1) return;

    const id = window.setInterval(() => {
      featuredEmblaApi.scrollNext();
    }, 3000);

    return () => window.clearInterval(id);
  }, [featuredEmblaApi, featuredPosts.length]);

  if (postsQuery.isLoading) {
    return (
      <PageWrapper className="space-y-20">
        <HomePageSkeleton isAuthenticated={isAuthenticated} />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-20">
      {featuredPosts.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-heading">Featured</h2>
          <div className="overflow-hidden" ref={featuredEmblaRef}>
            <div className="-mx-1 flex py-1">
              {featuredPosts.map((post, index) => (
                <div
                  key={post.id}
                  className={`min-w-0 flex-[0_0_92%] px-2 transition-opacity duration-300 ${selectedFeaturedIndex === index ? "opacity-100" : "opacity-45"}`}
                >
                  <FeaturedPostCard post={post} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <h2 className="text-2xl font-heading">Recent posts</h2>
          {postsQuery.error ? (
            <ErrorState message={postsQuery.error.message} onRetry={() => void postsQuery.refetch()} />
          ) : posts.length === 0 ? (
            <EmptyState title="No posts yet" description="Content will appear here as soon as posts are available." />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
              <Pagination
                currentPage={postsQuery.data?.current_page || postsQuery.data?.meta?.current_page || 1}
                lastPage={postsQuery.data?.last_page || postsQuery.data?.meta?.last_page || 1}
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        <div className="space-y-4">
          <Sidebar title="Categories">
            <div className="space-y-1 text-sm">
              {(categoriesQuery.data || [])
                .slice(0, 12)
                .sort((left, right) => left.name.localeCompare(right.name))
                .map((category) => (
                  <CategoryLink key={category.id} category={category} />
                ))}
              {categoriesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading categories...</p> : null}
            </div>
          </Sidebar>

          {isAuthenticated ? (
            <Sidebar title="Quick links">
              <div className="flex flex-col gap-2">
                <Button asChild variant="ghost" className="justify-start"><Link to="/profile">Profile</Link></Button>
                <Button asChild variant="ghost" className="justify-start"><Link to="/saved">Saved</Link></Button>
                <Button asChild variant="ghost" className="justify-start"><Link to="/for-me">For me</Link></Button>
                <Button asChild variant="ghost" className="justify-start"><Link to="/settings">Settings</Link></Button>
              </div>
            </Sidebar>
          ) : null}
        </div>
      </div>
    </PageWrapper>
  );
}
