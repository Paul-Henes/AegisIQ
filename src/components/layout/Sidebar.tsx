"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bot,
  Shield,
  Building2,
  Globe,
  Lightbulb,
  FileText,
  ClipboardList,
  Settings,
  BookOpen,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/data/workspace-store";

const navigation = [
  { name: "Dashboard",          href: "/",               icon: LayoutDashboard },
  { name: "AI Systems",         href: "/systems",        icon: Bot },
  { name: "Risk Assessment",    href: "/assessment",     icon: Shield },
  { name: "Framework Mapping",  href: "/framework",      icon: BookOpen },
  { name: "Vendor Risk",        href: "/vendors",        icon: Building2 },
  { name: "Cyber Risk",         href: "/cyber",          icon: Globe },
  { name: "Recommendations",    href: "/recommendations", icon: Lightbulb },
  { name: "Executive Reports",  href: "/reports",        icon: FileText },
  { name: "Audit Trail",        href: "/audit",          icon: ClipboardList },
  { name: "Settings",           href: "/settings",       icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const contact = data.company.contactPerson || "Workspace User";
  const initials = contact
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "AI";

  const navItems = (
    <>
      {navigation.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-semibold transition-all duration-150 cursor-pointer",
              isActive
                ? "bg-blue-500/25 text-white ring-1 ring-blue-300/35 shadow-sm"
                : "text-blue-100/75 hover:text-white hover:bg-blue-500/15"
            )}
          >
            <item.icon
              className={cn(
                "w-5 h-5 flex-shrink-0",
                isActive ? "text-blue-200" : "text-blue-200/55"
              )}
              strokeWidth={isActive ? 2.3 : 1.9}
            />
            <span className="truncate">{item.name}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-blue-900/35 bg-[#0b1d3a] px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-500 shadow-sm shadow-blue-950/40">
            <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <p className="text-white font-bold text-[17px] tracking-tight">AegisIQ</p>
            <p className="text-blue-200/80 text-[13px] font-medium">AI Risk Cockpit</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-100 ring-1 ring-blue-300/20"
          aria-label="Navigation öffnen"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-x-3 top-[76px] z-50 rounded-2xl border border-blue-300/20 bg-[#0b1d3a] p-3 shadow-2xl shadow-blue-950/30 lg:hidden">
          <nav className="space-y-1">{navItems}</nav>
        </div>
      )}

      <aside className="fixed inset-y-0 left-0 z-50 hidden w-72 flex-col bg-[#0B1D3A] border-r border-blue-900/40 lg:flex">

      {/* Logo */}
      <div className="flex items-center gap-3 px-6 h-[82px] border-b border-blue-900/40 flex-shrink-0">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-blue-500 shadow-sm shadow-blue-900/40">
          <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <p className="text-white font-bold text-[18px] tracking-tight">AegisIQ</p>
          <p className="text-blue-200/75 text-[13px] font-medium">AI Risk Cockpit</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
        {navItems}
      </nav>

      {/* Footer / User */}
      <div className="px-4 py-4 border-t border-blue-900/40 flex-shrink-0">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-blue-500/10 transition-colors cursor-pointer">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-blue-50 text-[15px] font-semibold truncate leading-tight">{contact}</p>
            <p className="text-blue-200/65 text-[13px] truncate leading-tight mt-0.5">
              {data.company.name || "AegisIQ Workspace"}
            </p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
