import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ListIcon, MagnifyingGlassIcon, MonitorIcon, MoonIcon, SunIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import BrandName from "@/components/layout/BrandName";
import PageWrapper from "@/components/layout/PageWrapper";
import useAuthContext from "@/hooks/useAuthContext";
import { useSearchPosts } from "@/hooks/useSearchPosts";
import { useTags } from "@/hooks/useTags";
import { useCategories } from "@/hooks/useCategories";
import { useAtom } from "jotai";
import { themeAtom } from "@/store/atoms/ui.atoms";

export default function NavBar() {
  const SEARCH_ANIMATION_MS = 250;
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLayerVisible, setSearchLayerVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [theme, setTheme] = useAtom(themeAtom);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const searchDialogRef = useRef<HTMLInputElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const { isAuthenticated, user, logout } = useAuthContext();
  const categoriesQuery = useCategories();
  const tagsQuery = useTags();
  const trimmedSearch = debouncedSearch.trim();
  const hasSearchFilters = trimmedSearch.length > 0 || selectedCategoryId !== null || selectedTags.length > 0;
  const postsQuery = useSearchPosts({
    query: trimmedSearch,
    categoryId: selectedCategoryId,
    tags: selectedTags,
    enabled: searchOpen && hasSearchFilters,
  });
  const suggestedCategories = useMemo(() => (categoriesQuery.data || []).slice(0, 6), [categoriesQuery.data]);
  const suggestedTags = useMemo(() => (tagsQuery.data || []).slice(0, 8), [tagsQuery.data]);

  const openSearch = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setSearchLayerVisible(true);
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchText("");
    setDebouncedSearch("");
    setSelectedCategoryId(null);
    setSelectedTags([]);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setSearchLayerVisible(false);
      closeTimerRef.current = null;
    }, SEARCH_ANIMATION_MS);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(searchText), 350);
    return () => window.clearTimeout(id);
  }, [searchText]);

  useEffect(() => {
    if (!searchOpen) return;
    const id = window.setTimeout(() => {
      searchDialogRef.current?.focus();
      searchDialogRef.current?.select();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSearch();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  return (
    <header className={`sticky top-0 z-50 border-b bg-background/90 ${searchLayerVisible ? "backdrop-blur-none" : "backdrop-blur"}`}>
      <PageWrapper className="py-3">
        <div className="flex items-center gap-3">
          <BrandName />

          <div className="hidden flex-1 justify-center md:flex">
            <div className={`relative w-full max-w-xl transition-all duration-300 ${searchLayerVisible ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"}`}>
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                onFocus={openSearch}
                placeholder="Search posts..."
                className="h-10 pl-9 pr-16"
                aria-label="Search posts"
              />
              <button
                type="button"
                onClick={openSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded border px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                Ctrl+K
              </button>
            </div>
          </div>

          <div className="ml-auto hidden items-center gap-2 md:flex">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Theme toggle">
                  {theme === "light" ? <SunIcon className="size-5" /> : null}
                  {theme === "dark" ? <MoonIcon className="size-5" /> : null}
                  {theme === "system" ? <MonitorIcon className="size-5" /> : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {!isAuthenticated ? (
              <>
                <Button asChild variant="ghost"><Link to="/login" search={{ redirect: "/" }}>Login</Link></Button>
                <Button asChild><Link to="/register">Register</Link></Button>
              </>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 w-10 rounded-full p-0">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.image || undefined} />
                      <AvatarFallback>{user?.name?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild><Link to="/profile">Profile</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/dashboard">Dashboard</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
                <ListIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-3">
                <Input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  onFocus={() => {
                    setOpen(false);
                    openSearch();
                  }}
                  placeholder="Search posts..."
                  aria-label="Search posts"
                />
                <Button asChild variant="ghost" className="justify-start" onClick={() => setOpen(false)}><Link to="/">Home</Link></Button>
                <Button asChild variant="ghost" className="justify-start" onClick={() => setOpen(false)}><Link to="/posts">Posts</Link></Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="justify-start">Theme</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                {!isAuthenticated ? (
                  <>
                    <Button asChild onClick={() => setOpen(false)}><Link to="/login" search={{ redirect: "/" }}>Login</Link></Button>
                    <Button asChild variant="secondary" onClick={() => setOpen(false)}><Link to="/register">Register</Link></Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setOpen(false)}><Link to="/profile">Profile</Link></Button>
                    <Button asChild variant="ghost" className="justify-start" onClick={() => setOpen(false)}><Link to="/dashboard">Dashboard</Link></Button>
                    <Button variant="destructive" onClick={logout}>Logout</Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </PageWrapper>

      {searchLayerVisible ? (
        <div
          className={`fixed inset-0 z-[70] transition-[background-color,opacity,backdrop-filter] duration-300 ${searchOpen ? "bg-background/45 opacity-100 backdrop-blur-md" : "pointer-events-none bg-background/0 opacity-0 backdrop-blur-none"}`}
          onClick={closeSearch}
        >
          <PageWrapper className="py-6">
            <div
              className={`mx-auto mt-10 w-full max-w-4xl border bg-background shadow-2xl transition-[transform,opacity] duration-300 ${searchOpen ? "translate-y-0 scale-100 opacity-100" : "-translate-y-3 scale-[0.98] opacity-0"}`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="border-b p-4">
                <div className="relative">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchDialogRef}
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Search posts..."
                    className="h-12 pl-9 pr-12 text-base"
                    aria-label="Search posts"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={closeSearch}
                    className="absolute right-1 top-1/2 size-8 -translate-y-1/2"
                    aria-label="Close search"
                  >
                    <XIcon className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-5 p-4">
                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchText("");
                      setDebouncedSearch("");
                      setSelectedCategoryId(null);
                      setSelectedTags([]);
                    }}
                  >
                    Clear filters
                  </Button>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedCategories.map((category) => (
                      <Button
                        key={category.id}
                        type="button"
                        variant={selectedCategoryId === Number(category.id) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const categoryId = Number(category.id);
                          if (!Number.isFinite(categoryId)) return;
                          setSelectedCategoryId((current) => (current === categoryId ? null : categoryId));
                        }}
                      >
                        {category.name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedTags.map((tag) => (
                      <Button
                        key={tag.id}
                        type="button"
                        variant={selectedTags.includes(tag.name) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setSelectedTags((current) =>
                            current.includes(tag.name) ? current.filter((item) => item !== tag.name) : [...current, tag.name],
                          );
                        }}
                      >
                        #{tag.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mx-4 mb-4 border">
                {!hasSearchFilters ? null : postsQuery.isLoading ? (
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                  </div>
                ) : postsQuery.error ? (
                  <p className="p-6 text-sm text-destructive">{postsQuery.error.message}</p>
                ) : (postsQuery.data?.data || []).length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground">No posts found.</p>
                ) : (
                  <div className="max-h-[46vh] divide-y overflow-y-auto">
                    {(postsQuery.data?.data || []).map((post) => (
                      <Link
                        key={post.id}
                        to="/posts/$slug"
                        params={{ slug: post.slug }}
                        onClick={closeSearch}
                        className="block p-4 transition-colors hover:bg-muted/50"
                      >
                        <p className="font-medium">{post.title}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.excerpt || post.content || "No preview available."}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </PageWrapper>
        </div>
      ) : null}
    </header>
  );
}
