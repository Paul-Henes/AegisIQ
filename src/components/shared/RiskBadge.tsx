import type { RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEVEL_STYLES: Record<RiskLevel, string> = {
  Low:      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Medium:   "bg-amber-50   text-amber-700   ring-1 ring-amber-200",
  High:     "bg-orange-50  text-orange-700  ring-1 ring-orange-200",
  Critical: "bg-red-50     text-red-700     ring-1 ring-red-200",
};

interface RiskBadgeProps {
  level: RiskLevel;
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1.5 rounded-lg text-[14px] font-semibold leading-tight",
        LEVEL_STYLES[level],
        className
      )}
    >
      {level}
    </span>
  );
}
