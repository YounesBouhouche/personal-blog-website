import type { Category } from "@/types";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "@phosphor-icons/react";

export default function CategoryLink({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  return (
    <Link
      to="/categories/$slug"
      params={{ slug: category.slug }}
      className={cn(
        "group flex items-center px-4 py-2 text-muted-foreground transition-colors hover:text-primary",
        className
      )}
    >
      <span className="flex-1">{category.name}</span>
      <ArrowRightIcon className="-translate-x-1 opacity-0 transition-transform group-hover:translate-x-0 group-hover:opacity-100" />
    </Link>
  );
}