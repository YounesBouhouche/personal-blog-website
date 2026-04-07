import { Link } from "@tanstack/react-router";
import {
  BookmarkSimple,
  ChatCircle,
  Heart,
  ShareNetwork,
  User,
} from "@phosphor-icons/react";
import { Card } from "@/components/ui/card";
import type { Post } from "@/types";

interface FeaturedPostCardProps {
  post: Post;
}

export default function FeaturedPostCard({ post }: FeaturedPostCardProps) {
  return (
    <Link
      to="/posts/$slug"
      params={{ slug: post.slug }}
      className="group block h-full"
    >
      <Card className="h-full overflow-hidden py-0">
        <div className="grid h-full grid-cols-[42%_1fr]">
          {post.image ? (
            <img
              src={post.image}
              alt={post.title}
              className="h-full min-h-[260px] w-full object-cover"
            />
          ) : (
            <div className="h-full min-h-[260px] bg-muted" />
          )}

          <div className="flex min-h-[260px] flex-col justify-between p-5 md:p-6">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <User className="size-4" />
                {post.author?.name || "Unknown author"}
              </p>

              <h3 className="font-heading text-2xl leading-tight transition-colors group-hover:text-primary md:text-3xl">
                {post.title}
              </h3>

              <p className="line-clamp-3 text-sm text-muted-foreground md:text-base">
                {post.excerpt || "No preview available."}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t pt-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ChatCircle className="size-4" />
                  {post.comments_count ?? 0}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="size-4" />
                  {post.likes_count ?? 0}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <span className="inline-flex size-8 items-center justify-center">
                  <BookmarkSimple className="size-4" />
                </span>
                <span className="inline-flex size-8 items-center justify-center">
                  <ShareNetwork className="size-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
