"use client";

import { Bell } from "lucide-react";
import { AppGuideButton } from "@/components/layout/AppGuideButton";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  return (
    <header className="sticky top-16 lg:top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-blue-100 px-5 sm:px-8 h-[82px] flex items-center shadow-sm shadow-blue-950/[0.03]">
      <div className="flex items-center justify-between gap-4 w-full">
        <div className="min-w-0">
          <h1 className="text-[24px] font-bold text-slate-950 tracking-tight leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[15px] text-slate-600 mt-1 leading-tight truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          {actions}
          <AppGuideButton />
          <button
            className="relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Benachrichtigungen"
          >
            <Bell className="w-5 h-5" strokeWidth={1.8} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>
        </div>
      </div>
    </header>
  );
}
