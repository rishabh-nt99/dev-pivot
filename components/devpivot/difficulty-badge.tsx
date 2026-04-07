import type { Difficulty } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<Difficulty, string> = {
  Easy:
    "border-brand/35 bg-brand/10 text-brand",
  Medium:
    "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Hard: "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "shrink-0 border font-medium transition-colors duration-75",
        styles[difficulty]
      )}
    >
      {difficulty}
    </Badge>
  );
}
