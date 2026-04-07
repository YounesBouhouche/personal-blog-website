import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PageWrapper from "@/components/layout/PageWrapper";
import AuthorCard from "@/components/shared/AuthorCard";
import CommentForm from "@/components/shared/CommentForm";
import CommentItem from "@/components/shared/CommentItem";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PostSkeleton from "@/components/shared/PostSkeleton";
import TagBadge from "@/components/shared/TagBadge";
import CategoryBadge from "@/components/shared/CategoryBadge";
import useAuthContext from "@/hooks/useAuthContext";
import { useComments } from "@/hooks/useComments";
import { usePost } from "@/hooks/usePost";
import { usePostToggle } from "@/hooks/usePostToggle";
import { usePostMutations } from "@/hooks/usePostMutations";
import { computeReadTime, formatDate } from "@/lib/utils";
import { BookmarkSimple, CalendarBlank, ChatCircle, Clock, CopySimple, Heart, ShareNetwork, User } from "@phosphor-icons/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useAtomValue } from "jotai";
import { themeAtom } from "@/store/atoms/ui.atoms";
import { useNavigate } from "@tanstack/react-router";

interface HeadingItem {
  id: string;
  level: number;
  text: string;
}

function normalizeHeadingId(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractHeadings(markdown: string): HeadingItem[] {
  return markdown
    .split("\n")
    .map((line) => line.match(/^(#{1,3})\s+(.+)$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => ({
      level: match[1].length,
      text: match[2].trim(),
      id: normalizeHeadingId(match[2]),
    }));
}

interface PostDetailPageProps {
  slug: string;
}

export default function PostDetailPage({ slug }: PostDetailPageProps) {
  const navigate = useNavigate();
  const auth = useAuthContext();
  const postQuery = usePost(slug);
  const commentsQuery = useComments(slug);
  const { createCommentMutation } = usePostMutations(slug);
  const [activeHeading, setActiveHeading] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [outlineIndicator, setOutlineIndicator] = useState({ top: 0, height: 0 });
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const theme = useAtomValue(themeAtom);
  const outlineContainerRef = useRef<HTMLDivElement | null>(null);
  const outlineItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const copiedResetTimeoutRef = useRef<number | null>(null);

  const post = postQuery.data;
  const likeToggle = usePostToggle({
    postId: post?.id,
    toggle: "like",
    initialActive: post?.is_liked,
    initialLikesCount: post?.likes_count,
  });
  const saveToggle = usePostToggle({
    postId: post?.id,
    toggle: "save",
    initialActive: post?.is_saved,
  });
  const comments = commentsQuery.data || [];
  const markdownContent = post?.content || "";
  const headings = useMemo(() => extractHeadings(markdownContent), [markdownContent]);
  const isProgressVisible = scrollProgress > 0;
  const resolvedTheme = useMemo(() => {
    if (theme === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return theme;
  }, [theme]);

  useEffect(() => {
    if (!headings.length) return;

    let frame = 0;

    const syncActiveHeading = () => {
      const headingElements = headings
        .map((heading) => ({
          id: heading.id,
          element: document.getElementById(heading.id),
        }))
        .filter((item): item is { id: string; element: HTMLElement } => Boolean(item.element));

      if (!headingElements.length) {
        setActiveHeading(headings[0]?.id ?? null);
        return;
      }

      const activationOffset = 140;
      const current =
        headingElements
          .filter((item) => item.element.getBoundingClientRect().top <= activationOffset)
          .at(-1) ?? headingElements[0];

      setActiveHeading((prev) => (prev === current.id ? prev : current.id));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        syncActiveHeading();
        frame = 0;
      });
    };

    syncActiveHeading();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  useEffect(() => {
    const handleScroll = () => {
      const article = document.getElementById("post-article");
      if (!article) {
        setScrollProgress(0);
        return;
      }

      const top = article.offsetTop;
      const total = Math.max(article.scrollHeight - window.innerHeight, 1);
      const raw = (window.scrollY - top) / total;
      const next = Math.min(1, Math.max(0, raw));
      setScrollProgress(next);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [post?.id]);

  useEffect(() => {
    if (!activeHeading) return;
    const current = outlineItemRefs.current[activeHeading];
    if (!current) return;
    current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeHeading]);

  useEffect(() => {
    const syncOutlineIndicator = () => {
      if (!activeHeading) {
        setOutlineIndicator({ top: 0, height: 0 });
        return;
      }

      const container = outlineContainerRef.current;
      const current = outlineItemRefs.current[activeHeading];
      if (!container || !current) {
        setOutlineIndicator({ top: 0, height: 0 });
        return;
      }

      const top = current.offsetTop - container.scrollTop;
      const height = current.offsetHeight;
      setOutlineIndicator((prev) => {
        if (prev.top === top && prev.height === height) return prev;
        return { top, height };
      });
    };

    syncOutlineIndicator();
    const container = outlineContainerRef.current;
    if (!container) return;

    container.addEventListener("scroll", syncOutlineIndicator, { passive: true });
    window.addEventListener("resize", syncOutlineIndicator);

    return () => {
      container.removeEventListener("scroll", syncOutlineIndicator);
      window.removeEventListener("resize", syncOutlineIndicator);
    };
  }, [activeHeading, headings]);

  useEffect(() => {
    return () => {
      if (copiedResetTimeoutRef.current !== null) {
        window.clearTimeout(copiedResetTimeoutRef.current);
      }
    };
  }, []);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
  };

  const goToLogin = () => {
    const redirect = `${window.location.pathname}${window.location.search || ""}`;
    void navigate({
      to: "/login",
      search: { redirect: redirect || "/" },
    });
  };

  return (
    <PageWrapper className="space-y-6">
      {postQuery.isLoading ? (
        <PostSkeleton />
      ) : postQuery.error || !post ? (
        <ErrorState message={postQuery.error?.message || "Unable to load post"} onRetry={() => void postQuery.refetch()} />
      ) : (
        <>
          <div className={`sticky top-16 z-20 transition-opacity duration-300 ${isProgressVisible ? "opacity-100" : "opacity-0"}`}>
            <div className="h-1 w-full overflow-hidden rounded-full bg-muted/60">
              <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${Math.round(scrollProgress * 100)}%` }} />
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            <aside className="hidden lg:block">
              <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto border p-3">
                <p className="mb-3 text-sm font-medium">On this page</p>
                <div ref={outlineContainerRef} className="relative max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
                  <div className="absolute left-0 top-0 h-full w-0.5 rounded bg-border" />
                  <div
                    className="absolute left-0 w-0.5 rounded bg-foreground/80 transition-[top,height] duration-300"
                    style={{ top: `${outlineIndicator.top}px`, height: `${outlineIndicator.height}px` }}
                  />
                  <div className="pl-4">
                    {headings.map((heading) => (
                      <button
                        key={heading.id}
                        ref={(element) => {
                          outlineItemRefs.current[heading.id] = element;
                        }}
                        type="button"
                        onClick={() => {
                          const element = document.getElementById(heading.id);
                          if (element) {
                            setActiveHeading(heading.id);
                            element.scrollIntoView({ behavior: "smooth", block: "start" });
                          }
                        }}
                        className={`block cursor-pointer w-full truncate rounded-md py-2 text-left text-sm leading-6 transition-colors ${activeHeading === heading.id ? "text-foreground" : "text-muted-foreground"}`}
                        style={{ paddingLeft: `${(heading.level - 1) * 10}px` }}
                      >
                        {heading.text}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            <article id="post-article" className="space-y-8 lg:space-y-10">
              {post.image ? <img src={post.image} alt={post.title} className="max-h-[420px] w-full object-cover" /> : null}
              {post.category ? <CategoryBadge category={post.category} /> : null}
              <h1 className="font-heading text-3xl sm:text-4xl">{post.title}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-4" weight="duotone" />
                  {post.author?.name || "Unknown author"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarBlank className="size-4" weight="duotone" />
                  {formatDate(post.published_at || post.created_at)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" weight="duotone" />
                  {computeReadTime(post.content)}
                </span>
              </div>
              {post.excerpt ? <p className="max-w-3xl text-xl leading-9 text-foreground/90 sm:text-2xl">{post.excerpt}</p> : null}
              <div className="flex flex-wrap gap-2">
                {(post.tags || []).map((tag) => (
                  <TagBadge key={tag.id} tag={tag} />
                ))}
              </div>

              <div className="prose prose-neutral max-w-none dark:prose-invert [&_h1]:mb-8 [&_h1]:mt-16 [&_h1]:text-4xl [&_h2]:mb-6 [&_h2]:mt-14 [&_h2]:text-3xl [&_h3]:mb-4 [&_h3]:mt-10 [&_h3]:text-2xl [&_pre]:m-0 [&_pre]:p-0 [&_code]:font-mono [&_table]:my-10 [&_table]:w-full [&_table]:border-separate [&_table]:border-spacing-y-2 [&_table]:font-mono [&_thead_th]:border [&_thead_th]:bg-muted/50 [&_thead_th]:px-4 [&_thead_th]:py-3 [&_tbody_td]:border [&_tbody_td]:px-4 [&_tbody_td]:py-3">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => {
                      const id = normalizeHeadingId(String(children || ""));
                      return <h1 id={id}>{children}</h1>;
                    },
                    h2: ({ children }) => {
                      const id = normalizeHeadingId(String(children || ""));
                      return <h2 id={id}>{children}</h2>;
                    },
                    h3: ({ children }) => {
                      const id = normalizeHeadingId(String(children || ""));
                      return <h3 id={id}>{children}</h3>;
                    },
                    pre: ({ children }) => <>{children}</>,
                    code: ({ className, children, ...props }) => {
                      const value = String(children).replace(/\n$/, "");
                      const languageMatch = /language-([a-z0-9+-]+)/i.exec(className || "");
                      const language = languageMatch?.[1]?.toLowerCase() || "text";
                      const codeKey = `${language}:${value.slice(0, 120)}`;

                      if (!languageMatch) {
                        return (
                          <code className="font-mono rounded bg-muted px-1.5 py-0.5" {...props}>
                            {children}
                          </code>
                        );
                      }

                      return (
                        <div className="relative my-12 overflow-hidden rounded-xl border">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(value);
                              setCopiedCodeKey(codeKey);
                              if (copiedResetTimeoutRef.current !== null) {
                                window.clearTimeout(copiedResetTimeoutRef.current);
                              }
                              copiedResetTimeoutRef.current = window.setTimeout(() => {
                                setCopiedCodeKey((current) => (current === codeKey ? null : current));
                              }, 1500);
                            }}
                            className="absolute right-20 top-3 z-10 inline-flex items-center gap-1 rounded border bg-background/90 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                          >
                            <CopySimple className="size-3" />
                            {copiedCodeKey === codeKey ? "Copied" : "Copy"}
                          </button>
                          <span className="absolute right-3 top-3 z-10 rounded border bg-background/90 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                            {language}
                          </span>
                          <SyntaxHighlighter
                            language={language}
                            style={resolvedTheme === "dark" ? vscDarkPlus : oneLight}
                            PreTag="div"
                            customStyle={{ margin: 0, padding: "1rem", background: "transparent" }}
                            codeTagProps={{ style: { fontFamily: "var(--font-mono)", fontSize: "0.92rem" } }}
                          >
                            {value}
                          </SyntaxHighlighter>
                        </div>
                      );
                    },
                    table: ({ children }) => <table>{children}</table>,
                    th: ({ children }) => <th>{children}</th>,
                    td: ({ children }) => <td>{children}</td>,
                  }}
                >
                  {post.content || "No content available."}
                </ReactMarkdown>
              </div>

              <div className="flex flex-wrap gap-2 border-y py-4">
                <Button
                  onClick={() => {
                    if (!auth.isAuthenticated) {
                      goToLogin();
                      return;
                    }
                    likeToggle.trigger();
                  }}
                  disabled={likeToggle.isPending}
                  variant="outline"
                >
                  <Heart className="mr-2 size-4" weight={likeToggle.isActive ? "fill" : "regular"} />
                  {likeToggle.likesCount ?? 0}
                </Button>
                <Button
                  variant="outline"
                  disabled={saveToggle.isPending}
                  onClick={() => {
                    if (!auth.isAuthenticated) {
                      goToLogin();
                      return;
                    }
                    saveToggle.trigger();
                  }}
                >
                  <BookmarkSimple className="mr-2 size-4" weight={saveToggle.isActive ? "fill" : "regular"} />
                  {saveToggle.isActive ? "Saved" : "Save"}
                </Button>
                <Button variant="outline"><ShareNetwork className="mr-2 size-4" />Share</Button>
                <Button variant="outline" onClick={() => void copyLink()}><CopySimple className="mr-2 size-4" />Copy link</Button>
                <Button
                  variant="outline"
                  disabled={!auth.isAuthenticated}
                  onClick={() => {
                    const commentsElement = document.getElementById("comments");
                    commentsElement?.scrollIntoView({ behavior: "smooth" });
                  }}
                ><ChatCircle className="mr-2 size-4" />Comment</Button>
              </div>

              {post.author ? <AuthorCard author={post.author} /> : null}

              <section id="comments" className="space-y-4">
                <h2 className="font-heading text-3xl">Comments</h2>
                {commentsQuery.isLoading ? (
                      <p className="text-sm text-muted-foreground">Loading comments...</p>
                    ) : commentsQuery.error ? (
                      <ErrorState message={commentsQuery.error.message} onRetry={() => void commentsQuery.refetch()} />
                    ) : comments.length === 0 ? (
                      <EmptyState title="No comments" description="Be the first to share your thoughts." />
                    ) : (
                      comments.map((comment) => <CommentItem key={comment.id} comment={comment} />)
                    )}

                {auth.isAuthenticated ? (
                  <CommentForm
                    isLoading={createCommentMutation.isPending}
                    onSubmit={async (body) => {
                      await createCommentMutation.mutateAsync(body);
                    }}
                  />
                ) : (
                  <Card>
                    <CardContent className="p-4 text-sm text-muted-foreground">Please login to comment.</CardContent>
                  </Card>
                )}
              </section>
            </article>
          </div>
        </>
      )}
    </PageWrapper>
  );
}
