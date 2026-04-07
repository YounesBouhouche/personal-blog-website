import { Link } from "@tanstack/react-router";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Post } from "@/types";
import { computeReadTime, formatDate } from "@/lib/utils";
import CategoryBadge from "@/components/shared/CategoryBadge";
import TagBadge from "@/components/shared/TagBadge";
import { BookmarkSimple, Heart } from "@phosphor-icons/react";
import useAuthContext from "@/hooks/useAuthContext";
import { useNavigate } from "@tanstack/react-router";
import { usePostToggle } from "@/hooks/usePostToggle";
import type { MouseEvent } from "react";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const navigate = useNavigate();
  const auth = useAuthContext();

  const likeToggle = usePostToggle({
    postId: post.id,
    toggle: "like",
    initialActive: post.is_liked,
    initialLikesCount: post.likes_count,
  });

  const saveToggle = usePostToggle({
    postId: post.id,
    toggle: "save",
    initialActive: post.is_saved,
  });

  const handleLoginRedirect = () => {
    const redirect = `${window.location.pathname}${window.location.search || ""}`;
    void navigate({
      to: "/login",
      search: { redirect: redirect || "/" },
    });
  };

  const onLikeClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!auth.isAuthenticated) {
      handleLoginRedirect();
      return;
    }
    likeToggle.trigger();
  };

  const onSaveClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!auth.isAuthenticated) {
      handleLoginRedirect();
      return;
    }
    saveToggle.trigger();
  };

  return (
    <Link to="/posts/$slug" params={{ slug: post.slug }} className="block h-full group">
      <Card className="h-full">
        {post.image ? <img src={post.image} alt={post.title} className="h-48 w-full rounded-t-lg object-cover" /> : null}
        <CardHeader className="space-y-3">
          {post.category ? <CategoryBadge category={post.category} /> : null}
          <CardTitle className="line-clamp-2 text-xl group-hover:text-primary transition-all">{post.title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {post.author?.name || "Unknown author"} · {formatDate(post.published_at || post.created_at)} · {computeReadTime(post.content)}
          </p>
        </CardHeader>
        <CardContent>
          <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt || "No preview available."}</p>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onLikeClick} disabled={likeToggle.isPending}>
              <Heart className="size-4" weight={likeToggle.isActive ? "fill" : "regular"} />
              <span>{likeToggle.likesCount ?? 0}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={onSaveClick} disabled={saveToggle.isPending}>
              <BookmarkSimple className="size-4" weight={saveToggle.isActive ? "fill" : "regular"} />
              <span>{saveToggle.isActive ? "Saved" : "Save"}</span>
            </Button>
          </div>
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.slice(0, 4).map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
              {post.tags && post.tags.length > 4 ? <Badge variant="secondary">+{post.tags.length - 4}</Badge> : null}
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
