import { Badge } from "@/components/ui/badge";
import type { Tag } from "@/types";

interface TagBadgeProps {
  tag: Pick<Tag, "name">;
}

export default function TagBadge({ tag }: TagBadgeProps) {
  return <Badge variant="secondary" className="text-xs">#{tag.name}</Badge>;
}
