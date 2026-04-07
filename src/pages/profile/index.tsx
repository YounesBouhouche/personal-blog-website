import { useState } from "react";
import { EnvelopeSimpleIcon, GlobeSimpleIcon, NotePencilIcon, UsersIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PageWrapper from "@/components/layout/PageWrapper";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import PostCard from "@/components/shared/PostCard";
import PostSkeleton from "@/components/shared/PostSkeleton";
import { usePosts } from "@/hooks/usePosts";
import { useProfile } from "@/hooks/useProfile";
import useAuthContext from "@/hooks/useAuthContext";
import type { User } from "@/types";
import useUpdateProfile from "@/hooks/useUpdateProfile";
import { Badge } from "@/components/ui/badge";

function getDraftFromProfile(profile: User | null | undefined) {
  return {
    name: profile?.name || "",
    bio: profile?.bio || "",
    website: profile?.website || "",
  };
}

export default function ProfilePage() {
  const auth = useAuthContext();
  const profileQuery = useProfile();
  const profile = profileQuery.data || auth.user;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(() => getDraftFromProfile(profile));
  const postsQuery = usePosts({ authorId: profile?.id });
  const { mutate, isLoading } = useUpdateProfile({
    name: draft.name,
    bio: draft.bio,
    website: draft.website,
  });
  
  const handleUpdateProfile = async () => {
    await mutate();
    setIsEditing(false);
  }

  return (
    <PageWrapper className="space-y-6">
      <Card>
        <CardHeader className="flex items-start justify-between">
          <CardTitle>
            Profile
          </CardTitle>
          {!isEditing ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                setDraft(getDraftFromProfile(profile));
                setIsEditing(true);
              }}
              aria-label="Edit profile"
            >
              <NotePencilIcon className="size-4" />
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-5">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile?.image || undefined} />
              <AvatarFallback>{profile?.name?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 space-y-3">
              {isEditing ? (
                <>
                  <Input
                    value={draft.name}
                    onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                    placeholder="Name"
                  />
                  <Textarea
                    value={draft.bio}
                    onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))}
                    placeholder="Bio"
                    rows={3}
                  />
                  <Input
                    value={draft.website}
                    onChange={(event) => setDraft((current) => ({ ...current, website: event.target.value }))}
                    placeholder="Website"
                  />

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      onClick={handleUpdateProfile}
                      disabled={isLoading || !draft.name.trim()}
                    >
                      {isLoading ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setDraft(getDraftFromProfile(profile));
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-2xl font-semibold flex items-start gap-2">
                    {profile?.name || "Unknown user"}
                    <Badge variant="secondary" className="text-xs">{profile?.role || "User"}</Badge>
                  </p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UsersIcon className="size-4" />
                    {profile?.bio || "No bio available"}
                  </p>
                  <p className="inline-flex items-center gap-2 text-sm text-muted-foreground me-4">
                    <EnvelopeSimpleIcon className="size-4" />
                    {profile?.email || "No email available"}
                  </p>
                  <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <GlobeSimpleIcon className="size-4" />
                    {profile?.website || "No website available"}
                  </p>
                  <p className="text-xs text-muted-foreground">Joined: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "Unknown"}</p>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="font-heading text-2xl">My posts</h2>
        {postsQuery.isLoading ? (
          <PostSkeleton />
        ) : postsQuery.error ? (
          <ErrorState message={postsQuery.error.message} onRetry={() => void postsQuery.refetch()} />
        ) : (postsQuery.data?.data || []).length === 0 ? (
          <EmptyState title="No posts" description="You have not published any post yet." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {(postsQuery.data?.data || []).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </PageWrapper>
  );
}
