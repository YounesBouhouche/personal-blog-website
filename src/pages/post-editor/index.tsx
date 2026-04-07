import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import PageWrapper from "@/components/layout/PageWrapper";
import ErrorState from "@/components/shared/ErrorState";
import { useCategories } from "@/hooks/useCategories";
import { usePost } from "@/hooks/usePost";
import { usePostMutations } from "@/hooks/usePostMutations";
import { useTags } from "@/hooks/useTags";
import { toSlug } from "@/lib/utils";

interface PostEditorPageProps {
  postId?: string;
  slugForEdit?: string;
}

export default function PostEditorPage({ postId, slugForEdit }: PostEditorPageProps) {
  const navigate = useNavigate();
  const isEdit = Boolean(postId);
  const categoriesQuery = useCategories();
  const tagsQuery = useTags();
  const postQuery = usePost(slugForEdit || "");
  const { createPostMutation, updatePostMutation } = usePostMutations();

  const sourcePost = postQuery.data;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !sourcePost) return;
    const syncId = window.setTimeout(() => {
      setTitle(sourcePost.title || "");
      setSlug(sourcePost.slug || "");
      setCategoryId(sourcePost.category ? String(sourcePost.category.id) : "");
      setContent(sourcePost.content || "");
      setPublished(Boolean(sourcePost.is_published));
      setSelectedTags((sourcePost.tags || []).map((tag) => String(tag.id)));
    }, 0);

    return () => window.clearTimeout(syncId);
  }, [isEdit, sourcePost]);

  const selectedTagNames = useMemo(() => {
    return (tagsQuery.data || []).filter((tag) => selectedTags.includes(String(tag.id))).map((tag) => tag.name).join(", ");
  }, [selectedTags, tagsQuery.data]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!slug.trim()) {
      setError("Slug is required");
      return;
    }
    if (!content.trim()) {
      setError("Content is required");
      return;
    }

    setError(null);
    const payload = {
      title,
      slug,
      category_id: categoryId || null,
      tags: selectedTags,
      content,
      is_published: published,
    };

    try {
      if (isEdit && postId) {
        const updated = await updatePostMutation.mutateAsync({ id: postId, payload });
        await navigate({ to: "/posts/$slug", params: { slug: updated.slug || slug } });
      } else {
        const created = await createPostMutation.mutateAsync(payload);
        await navigate({ to: "/posts/$slug", params: { slug: created.slug || slug } });
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save post");
    }
  };

  const isSubmitting = createPostMutation.isPending || updatePostMutation.isPending;

  return (
    <PageWrapper className="space-y-6">
      <h1 className="font-heading text-3xl">{isEdit ? "Edit post" : "New post"}</h1>

      {postQuery.error ? <ErrorState message={postQuery.error.message} onRetry={() => void postQuery.refetch()} /> : null}

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Update post" : "Create post"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setTitle(nextTitle);
                  if (!isEdit) setSlug(toSlug(nextTitle));
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" value={slug} onChange={(e) => setSlug(toSlug(e.target.value))} />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {(categoriesQuery.data || []).map((category) => (
                    <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated ids)</Label>
              <Input
                id="tags"
                value={selectedTags.join(",")}
                onChange={(e) => setSelectedTags(e.target.value.split(",").map((item) => item.trim()).filter(Boolean))}
              />
              <p className="text-xs text-muted-foreground">{selectedTagNames || "No matching tag names yet"}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" rows={14} value={content} onChange={(e) => setContent(e.target.value)} />
            </div>

            <div className="flex items-center gap-3">
              <Switch checked={published} onCheckedChange={setPublished} />
              <Label>Published</Label>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save post"}</Button>
          </form>
        </CardContent>
      </Card>
    </PageWrapper>
  );
}
