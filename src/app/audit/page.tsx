"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent } from "@/components/ui/card";
import { useWorkspace } from "@/lib/data/workspace-store";
import { ClipboardList, Search, User, Clock, FileText, Bot, Building2, Shield, Settings } from "lucide-react";
import type { AuditLog } from "@/lib/types";

const ACTION_TYPE_CONFIG: Record<AuditLog["actionType"], { color: string; bg: string }> = {
  created: { color: "text-emerald-700", bg: "bg-emerald-100" },
  updated: { color: "text-blue-700", bg: "bg-blue-100" },
  deleted: { color: "text-red-700", bg: "bg-red-100" },
  generated: { color: "text-purple-700", bg: "bg-purple-100" },
  reviewed: { color: "text-amber-700", bg: "bg-amber-100" },
  exported: { color: "text-slate-700", bg: "bg-slate-100" },
};

const OBJECT_TYPE_ICONS: Record<AuditLog["affectedObjectType"], typeof FileText> = {
  system: Bot,
  assessment: Shield,
  vendor: Building2,
  recommendation: ClipboardList,
  report: FileText,
  policy: FileText,
  setting: Settings,
};

function formatTimestamp(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
  };
}

export default function AuditPage() {
  const { data } = useWorkspace();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  const filtered = data.auditLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.affectedObject.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || log.actionType === filterType;
    return matchesSearch && matchesType;
  });

  const actionTypes = ["All", "created", "updated", "reviewed", "generated", "exported", "deleted"] as const;

  return (
    <div className="flex-1">
      <Header
        title="Audit Trail"
        subtitle={`${data.auditLogs.length} logged events · Showing recent activity`}
      />

      <div className="p-8 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Events", value: data.auditLogs.length, color: "text-slate-900" },
            { label: "Assessments", value: data.auditLogs.filter((l) => l.affectedObjectType === "assessment").length, color: "text-blue-600" },
            { label: "Reviews", value: data.auditLogs.filter((l) => l.actionType === "reviewed").length, color: "text-amber-600" },
            { label: "Reports Generated", value: data.auditLogs.filter((l) => l.actionType === "generated").length, color: "text-purple-600" },
          ].map((item) => (
            <Card key={item.label} className="border-blue-100 shadow-none">
              <CardContent className="p-5">
                <p className="text-[13px] font-medium text-slate-500">{item.label}</p>
                <p className={`text-[28px] font-bold mt-1 leading-none tracking-tight ${item.color}`}>{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, users, objects…"
              className="flex-1 text-[15px] bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {actionTypes.map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer capitalize ${filterType === type ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200"}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Log Timeline */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-[15px] font-semibold text-slate-600">No audit events match your filters</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filtered.map((log, i) => {
              const { date, time } = formatTimestamp(log.timestamp);
              const prevLog = filtered[i - 1];
              const prevDate = prevLog ? formatTimestamp(prevLog.timestamp).date : null;
              const showDateHeader = date !== prevDate;
              const config = ACTION_TYPE_CONFIG[log.actionType];
              const ObjectIcon = OBJECT_TYPE_ICONS[log.affectedObjectType];

              return (
                <div key={log.id}>
                  {showDateHeader && (
                    <div className="flex items-center gap-3 py-3 my-2">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-widest">{date}</span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>
                  )}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-blue-200 transition-colors">
                    <div className="flex items-start gap-4">
                      {/* Object Type Icon */}
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <ObjectIcon className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-md capitalize ${config.bg} ${config.color}`}>
                                {log.actionType}
                              </span>
                              <p className="text-[15px] font-semibold text-slate-900">{log.action}</p>
                            </div>
                            <p className="text-[14px] text-slate-600 mt-1">{log.affectedObject}</p>
                            {log.details && (
                              <p className="text-[13px] text-slate-400 mt-1.5 leading-relaxed">{log.details}</p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-[15px] font-medium text-slate-700 flex items-center gap-1 justify-end">
                              <User className="w-3 h-3" strokeWidth={2} />{log.user}
                            </p>
                            <p className="text-[13px] text-slate-400 mt-0.5 flex items-center gap-1 justify-end">
                              <Clock className="w-3 h-3" strokeWidth={2} />{time}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
