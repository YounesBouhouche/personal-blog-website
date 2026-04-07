import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import PageWrapper from "@/components/layout/PageWrapper";
import ErrorState from "@/components/shared/ErrorState";
import { useCategories } from "@/hooks/useCategories";
import { usePostFromId } from "@/hooks/usePost";
import { usePostMutations } from "@/hooks/usePostMutations";
import { useSearchTags } from "@/hooks/useSearchTags";
import { markdownSanitizeSchema } from "@/lib/markdownSanitize";
import { toSlug } from "@/lib/utils";
import MDEditor from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

interface PostEditorPageProps {
  postId?: string;
}

export default function PostEditorPage({ postId }: PostEditorPageProps) {
  const navigate = useNavigate();
  const isEdit = Boolean(postId);
  const categoriesQuery = useCategories();
  const postLookupKey = isEdit ? String(postId || "") : "";
  const postQuery = usePostFromId(postLookupKey);
  const { createPostMutation, updatePostMutation } = usePostMutations();

  const sourcePost = postQuery.data;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [debouncedTagQuery, setDebouncedTagQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentTagQuery = useMemo(() => {
    const parts = tagsInput.split(/\s+/);
    return parts.at(-1) || "";
  }, [tagsInput]);

  const matchingTagsQuery = useSearchTags(debouncedTagQuery);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedTagQuery(currentTagQuery), 250);
    return () => window.clearTimeout(id);
  }, [currentTagQuery]);

  useEffect(() => {
    if (!isEdit || !sourcePost) return;
    const syncId = window.setTimeout(() => {
      setTitle(sourcePost.title || "");
      setSlug(sourcePost.slug || "");
      setCategoryId(sourcePost.category ? String(sourcePost.category.id) : "");
      setContent(sourcePost.content || "");
      setPublished(Boolean(sourcePost.is_published));
      setTagsInput((sourcePost.tags || []).map((tag) => tag.name).join(" "));
    }, 0);

    return () => window.clearTimeout(syncId);
  }, [isEdit, sourcePost]);

  const parsedTags = useMemo(
    () => tagsInput.split(/\s+/).map((item) => item.trim()).filter(Boolean),
    [tagsInput],
  );
  const editorColorMode = document.documentElement.classList.contains("dark") ? "dark" : "light";
  const isInitializingEdit = isEdit && (postQuery.isLoading || postQuery.isFetching || !sourcePost);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isInitializingEdit) return;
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
      tags: parsedTags,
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
  const isFormDisabled = isSubmitting || isInitializingEdit;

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
                disabled={isFormDisabled}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setTitle(nextTitle);
                  if (!isEdit) setSlug(toSlug(nextTitle));
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" value={slug} disabled={isFormDisabled} onChange={(e) => setSlug(toSlug(e.target.value))} />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId} disabled={isFormDisabled}>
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
              <Label htmlFor="tags">Tags (space separated)</Label>
              <Input
                id="tags"
                value={tagsInput}
                disabled={isFormDisabled}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="react nextjs frontend"
              />
              {matchingTagsQuery.isLoading ? (
                <p className="text-xs text-muted-foreground">Searching tags...</p>
              ) : (matchingTagsQuery.data || []).length > 0 ? (
                <ul className="space-y-1 rounded border p-2 text-sm">
                  {(matchingTagsQuery.data || []).slice(0, 8).map((tag) => (
                    <li key={tag.id} className="text-muted-foreground">{tag.name}</li>
                  ))}
                </ul>
              ) : null}
              <p className="text-xs text-muted-foreground">Any value is accepted. Matched tags appear above when available.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <div className="post-editor-md" data-color-mode={editorColorMode}>
                <MDEditor
                  id="content"
                  className="post-editor-md__editor"
                  value={content}
                  height={420}
                  preview="edit"
                  visibleDragbar={false}
                  textareaProps={{ disabled: isFormDisabled, placeholder: "Write your post in Markdown..." }}
                  onChange={(value) => setContent(value ?? "")}
                  previewOptions={{
                    rehypePlugins: [[rehypeSanitize, markdownSanitizeSchema]],
                  }}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch checked={published} disabled={isFormDisabled} onCheckedChange={setPublished} />
              <Label>Published</Label>
            </div>

            {isInitializingEdit ? <p className="text-sm text-muted-foreground">Loading post content...</p> : null}

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={isFormDisabled}>{isSubmitting ? "Saving..." : "Save post"}</Button>
          </form>
        </CardContent>
      </Card>
    </PageWrapper>
  );
}
