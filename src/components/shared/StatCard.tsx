import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: { value: number; label: string };
  highlight?: boolean;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-blue-600",
  iconBg = "bg-blue-50",
  trend,
  highlight,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "border shadow-sm shadow-blue-950/[0.03] hover:shadow-md hover:shadow-blue-100/80 transition-shadow duration-200 border-t-[4px]",
        highlight
          ? "border-red-200 border-t-red-500 bg-white"
          : "border-blue-100 border-t-blue-500 bg-white"
      )}
    >
      <CardContent className="p-6 sm:p-7">
        {/* Icon + Title row */}
        <div className="flex items-start justify-between mb-4">
          <p className={cn(
            "text-[15px] font-semibold leading-tight",
            highlight ? "text-red-600" : "text-slate-600"
          )}>
            {title}
          </p>
          <div className={cn("p-2.5 rounded-xl flex-shrink-0", highlight ? "bg-red-50" : iconBg)}>
            <Icon className={cn("w-5 h-5", highlight ? "text-red-500" : iconColor)} strokeWidth={1.8} />
          </div>
        </div>

        {/* Value */}
        <p className={cn(
          "text-[42px] font-bold leading-none tracking-tight",
          highlight ? "text-red-700" : "text-slate-900"
        )}>
          {value}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-[14px] text-slate-500 mt-3 leading-tight">{subtitle}</p>
        )}

        {trend && (
          <p className={cn(
            "text-[14px] mt-3 font-semibold leading-tight",
            trend.value < 0 ? "text-emerald-600" : "text-red-500"
          )}>
            {trend.value > 0 ? "+" : ""}{trend.value}% {trend.label}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
