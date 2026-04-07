import { Badge } from "@/components/ui/badge";
import { categoryToneClass, cn } from "@/lib/utils";
import type { Category } from "@/types";

interface CategoryBadgeProps {
  category: Pick<Category, "name">;
}

export default function CategoryBadge({ category }: CategoryBadgeProps) {
  return <Badge variant="outline" className={cn("border", categoryToneClass(category.name))}>{category.name}</Badge>;
}
