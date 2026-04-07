import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface BrandNameProps {
  className?: string;
}

export default function BrandName({ className }: BrandNameProps) {
  return (
    <Link to="/" className={cn("font-heading text-xl", className)}>
      Personal Blog
    </Link>
  );
}
