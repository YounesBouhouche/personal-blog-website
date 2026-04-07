import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EnvelopeSimpleIcon, GlobeSimpleIcon, UsersIcon } from "@phosphor-icons/react";
import type { User } from "@/types";

interface AuthorCardProps {
  author: User;
}

export default function AuthorCard({ author }: AuthorCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={author.image || undefined} />
          <AvatarFallback>{author.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-2">
          <p className="flex items-start gap-2 text-lg font-semibold">
            <span className="truncate">{author.name}</span>
            <Badge variant="secondary" className="text-[10px]">
              {author.role || "user"}
            </Badge>
          </p>

          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <UsersIcon className="size-4" />
            <span className="truncate">{author.bio || "No bio available"}</span>
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <EnvelopeSimpleIcon className="size-4" />
              <span className="truncate">{author.email}</span>
            </p>
            <p className="inline-flex items-center gap-2">
              <GlobeSimpleIcon className="size-4" />
              <span className="truncate">{author.website || "No website"}</span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
