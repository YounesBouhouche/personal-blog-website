import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { ArrowBendRightDown, CaretDown, CaretUp, PencilSimple, Trash } from "@phosphor-icons/react";
import { useEffect, useState, type FormEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { cn, formatTimeAgo } from "@/lib/utils";
import useAuthContext from "@/hooks/useAuthContext";
import type { Comment } from "@/types";

interface CommentItemProps {
  comment: Comment;
  depth?: number;
}

export default function CommentItem({ comment, depth = 0 }: CommentItemProps) {
  const { slug } = useParams({ from: "/posts/$slug" });
  const auth = useAuthContext();
  const queryClient = useQueryClient();
  const author = comment.user;
  const replies = comment.replies || [];
  const replyCount = replies.length;
  const hasReplies = replyCount > 0;
  const isOwner = Boolean(auth.user?.id !== undefined && author?.id !== undefined && String(auth.user.id) === String(author.id));
  const [isReplying, setIsReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(depth < 2);
  const [replyBody, setReplyBody] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [editError, setEditError] = useState<string | null>(null);

  const createReplyMutation = useMutation({
    mutationFn: async (body: string) => {
      const response = await apiRequest<Comment>({
        endpoint: `posts/${slug}/comments`,
        method: "POST",
        body: {
          body,
          parent_id: comment.id,
        },
      });

      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
      setIsReplying(false);
      setReplyBody("");
      setReplyError(null);
    },
  });

  const updateCommentMutation = useMutation({
    mutationFn: async (body: string) => {
      const response = await apiRequest<Comment>({
        endpoint: `comments/${comment.id}`,
        method: "PATCH",
        body: { body },
      });

      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
      setIsEditing(false);
      setEditError(null);
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async () => {
      await apiRequest<unknown>({
        endpoint: `comments/${comment.id}`,
        method: "DELETE",
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
    },
  });

  const handleReplySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = replyBody.trim();
    if (!value) {
      setReplyError("Reply is required");
      return;
    }

    setReplyError(null);
    await createReplyMutation.mutateAsync(value);
  };

  const toggleReplyForm = () => {
    setIsReplying((current) => {
      const next = !current;
      if (!next) {
        setReplyBody("");
        setReplyError(null);
      }
      return next;
    });
  };

  const toggleReplies = () => {
    setShowReplies((current) => !current);
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = editBody.trim();
    if (!value) {
      setEditError("Comment is required");
      return;
    }

    setEditError(null);
    await updateCommentMutation.mutateAsync(value);
  };

  return (
    <div className={cn(depth > 0 && "border-l border-border/60 pl-4")}>
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex items-start gap-3">
            <Avatar className="size-7 shrink-0">
              <AvatarImage src={author?.image || undefined} />
              <AvatarFallback>{author?.name?.slice(0, 2).toUpperCase() || "AN"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-xs font-medium text-muted-foreground">{author?.name || "Anonymous"}</p>
                <span className="text-xs text-muted-foreground">·</span>
                <p className="text-xs text-muted-foreground">{formatTimeAgo(comment.created_at)}</p>
              </div>
              {isEditing ? (
                <form onSubmit={handleEditSubmit} className="mt-2 space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor={`edit-${comment.id}`}>Edit comment</Label>
                    <Textarea
                      id={`edit-${comment.id}`}
                      value={editBody}
                      onChange={(event) => setEditBody(event.target.value)}
                      rows={4}
                    />
                    {editError ? <p className="text-sm text-destructive">{editError}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={updateCommentMutation.isPending}>
                      {updateCommentMutation.isPending ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setIsEditing(false);
                        setEditBody(comment.body);
                        setEditError(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{comment.body}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground" onClick={toggleReplyForm}>
              <ArrowBendRightDown className="size-3.5" />
              Reply
            </Button>

            {depth >= 2 && hasReplies ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground"
                onClick={toggleReplies}
                aria-expanded={showReplies}
              >
                {showReplies ? <CaretUp className="size-3.5" /> : <CaretDown className="size-3.5" />}
                {showReplies ? `Hide replies (${replyCount})` : `Show replies (${replyCount})`}
              </Button>
            ) : null}

            {isOwner ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-muted-foreground"
                  onClick={() => {
                    setIsEditing((current) => {
                      const next = !current;
                      if (next) {
                        setEditBody(comment.body);
                      }
                      setEditError(null);
                      return next;
                    });
                  }}
                  disabled={deleteCommentMutation.isPending}
                >
                  <PencilSimple className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-muted-foreground"
                  onClick={() => {
                    void deleteCommentMutation.mutateAsync();
                  }}
                  disabled={deleteCommentMutation.isPending || updateCommentMutation.isPending}
                >
                  <Trash className="size-3.5" />
                  {deleteCommentMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              </>
            ) : null}
          </div>

          {isReplying ? (
            <form onSubmit={handleReplySubmit} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor={`reply-${comment.id}`}>Reply</Label>
                <Textarea
                  id={`reply-${comment.id}`}
                  value={replyBody}
                  onChange={(event) => setReplyBody(event.target.value)}
                  rows={4}
                />
                {replyError ? <p className="text-sm text-destructive">{replyError}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={createReplyMutation.isPending}>
                  {createReplyMutation.isPending ? "Posting..." : "Post reply"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setIsReplying(false);
                    setReplyBody("");
                    setReplyError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : null}

          {(depth < 2 || showReplies) && hasReplies ? (
            <div className="space-y-3">
              {replies.map((reply) => (
                <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
