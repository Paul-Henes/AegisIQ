"use client";

import { Header } from "@/components/layout/Header";
import { StatCard } from "@/components/shared/StatCard";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Bot,
  AlertTriangle,
  ShieldAlert,
  Lightbulb,
  TrendingDown,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  useWorkspace,
} from "@/lib/data/workspace-store";
import Link from "next/link";
import { AIAnalystPanel } from "@/components/dashboard/AIAnalystPanel";

function scoreColor(score: number): string {
  if (score >= 75) return "#ef4444";
  if (score >= 50) return "#f97316";
  if (score >= 25) return "#f59e0b";
  return "#10b981";
}

export default function DashboardPage() {
  const { data, metrics: m } = useWorkspace();
  const recentSystems = data.systems.slice(0, 4);
  const topRecs = data.recommendations
    .filter((r) => r.priority === "Critical" || r.priority === "High")
    .slice(0, 4);
  const recentAudit = data.auditLogs.slice(0, 5);
  const companyName = data.company.name || "Workspace";

  return (
    <div className="flex-1">
      <Header
        title="Risk Dashboard"
        subtitle={`${companyName} · Eigene Risikodaten`}
      />

      <div className="p-5 sm:p-8 space-y-7">

        {/* ── Overall Risk Banner ─────────────────────────────── */}
        <div className="bg-gradient-to-br from-[#0B1D3A] to-[#12315f] rounded-2xl px-6 py-7 sm:px-8 sm:py-8 flex flex-col xl:flex-row xl:items-center justify-between gap-7 shadow-lg shadow-blue-950/10">
          <div>
            <p className="text-slate-400 text-[12px] font-semibold uppercase tracking-widest mb-2">
              Overall Risk Score
            </p>
            <div className="flex items-baseline gap-3">
              <span className="text-[58px] font-bold text-white leading-none tracking-tight">
                {m.overallRiskScore}
              </span>
              <span className="text-blue-100/45 text-[24px] font-light">/100</span>
              <span className="text-[18px] font-semibold text-orange-400 ml-1">
                {m.riskLevel} Risk
              </span>
            </div>
            <p className="text-blue-100/70 text-[16px] mt-3 max-w-2xl">
              {data.systems.length
                ? "Live score based on your saved AI systems and assessments."
                : "Add your first AI system to start building a real risk portfolio."}
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 xl:w-auto xl:flex xl:items-center xl:gap-0 xl:divide-x xl:divide-blue-900/60">
            {[
              { label: "Systems",      value: m.totalSystems,         color: "text-white" },
              { label: "High Risk",    value: m.highRiskSystems,      color: "text-orange-400" },
              { label: "Open Actions", value: m.openRecommendations,  color: "text-amber-400" },
              { label: "Cyber Pass",   value: `${m.cyberPassRate}%`,  color: "text-blue-400" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/6 px-4 py-4 text-center xl:rounded-none xl:bg-transparent xl:px-8 xl:py-0">
                <p className="text-blue-100/55 text-[12px] font-semibold uppercase tracking-widest mb-1">
                  {item.label}
                </p>
                <p className={`text-[26px] font-bold leading-none ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── KPI Cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="AI Systems Assessed"
            value={m.totalSystems}
            subtitle={`${m.highRiskSystems} require attention`}
            icon={Bot}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />
          <StatCard
            title="High-Risk Systems"
            value={m.highRiskSystems}
            subtitle={`${data.systems.filter((s) => s.riskClassification === "Critical").length} Critical · ${data.systems.filter((s) => s.riskClassification === "High").length} High`}
            icon={AlertTriangle}
            iconColor="text-red-500"
            iconBg="bg-red-50"
            highlight
          />
          <StatCard
            title="Open Recommendations"
            value={m.openRecommendations}
            subtitle={`${m.criticalRecommendations} critical priority`}
            icon={Lightbulb}
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
          />
          <StatCard
            title="Compliance Gaps"
            value={m.openComplianceGaps}
            subtitle="NIST · EU AI Act · GDPR"
            icon={ShieldAlert}
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
          />
        </div>

        {/* ── Charts Row ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Trend */}
          <Card className="lg:col-span-2 border-blue-100 bg-white shadow-none">
            <CardHeader className="px-6 pt-5 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">
                    Risk Score Trend
                  </CardTitle>
                  <p className="text-[13px] text-slate-400 mt-0.5">Past 6 months</p>
                </div>
                <span className="flex items-center gap-1.5 text-[13px] text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full">
                  <TrendingDown className="w-3.5 h-3.5" strokeWidth={2.5} />
                  Live
                </span>
              </div>
            </CardHeader>
            <CardContent className="px-6 pb-5">
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart
                  data={m.riskTrend.length ? m.riskTrend : [{ month: "Start", score: 0 }]}
                  margin={{ top: 4, right: 4, left: -22, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#94a3b8", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "none",
                      borderRadius: "10px",
                      color: "#f8fafc",
                      fontSize: 13,
                      fontWeight: 500,
                      padding: "8px 14px",
                    }}
                    formatter={(v) => [`${v} / 100`, "Risk Score"]}
                    cursor={{ stroke: "#e2e8f0", strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="url(#riskGrad)"
                    dot={{ fill: "#3b82f6", strokeWidth: 0, r: 3.5 }}
                    activeDot={{ r: 5.5, strokeWidth: 0, fill: "#2563eb" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Risk by Category */}
          <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
            <CardHeader className="px-6 pt-5 pb-4">
              <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">
                Risk by Category
              </CardTitle>
              <p className="text-[13px] text-slate-400 mt-0.5">
                Weighted across {m.totalSystems} systems
              </p>
            </CardHeader>
            <CardContent className="px-6 pb-5 space-y-4">
              {m.riskByCategory.map((cat) => (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[15px] font-medium text-slate-700">{cat.category}</span>
                    <span
                      className="text-[15px] font-bold"
                      style={{ color: scoreColor(cat.score) }}
                    >
                      {cat.score}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.score}%`,
                        backgroundColor: scoreColor(cat.score),
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* ── Systems + Recommendations ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* AI Systems */}
          <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
            <CardHeader className="px-6 pt-5 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">
                  AI Systems
                </CardTitle>
                <Link
                  href="/systems"
                  className="text-[13px] text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {recentSystems.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <Bot className="mx-auto mb-3 h-9 w-9 text-slate-300" />
                  <p className="font-semibold text-slate-700">Noch keine AI-Systeme</p>
                  <Link href="/systems" className="mt-2 inline-flex text-blue-600 font-semibold">
                    Erstes System anlegen
                  </Link>
                </div>
              ) : (
                recentSystems.map((sys) => (
                  <Link
                    key={sys.id}
                    href={`/systems/${sys.id}`}
                    className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4.5 h-4.5 text-blue-600" strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors leading-tight">
                        {sys.name}
                      </p>
                      <p className="text-[13px] text-slate-400 mt-0.5 leading-none">{sys.department}</p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="text-[15px] font-bold text-slate-800">{sys.riskScore.overall}</span>
                      <RiskBadge level={sys.riskClassification} />
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* Priority Actions */}
          <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
            <CardHeader className="px-6 pt-5 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">
                  Priority Actions
                </CardTitle>
                <Link
                  href="/recommendations"
                  className="text-[13px] text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-1">
              {topRecs.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <Lightbulb className="mx-auto mb-3 h-9 w-9 text-slate-300" />
                  <p className="font-semibold text-slate-700">Noch keine Maßnahmen</p>
                  <Link href="/recommendations" className="mt-2 inline-flex text-blue-600 font-semibold">
                    Maßnahme erfassen
                  </Link>
                </div>
              ) : (
                topRecs.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-start gap-3.5 px-3 py-3 rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-[5px] flex-shrink-0 ${
                        rec.priority === "Critical" ? "bg-red-500" : "bg-orange-400"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-semibold text-slate-900 leading-snug">{rec.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[13px] text-slate-400">{rec.affectedSystemName}</span>
                        <span className="text-slate-200">·</span>
                        <span
                          className={`text-[13px] font-semibold ${
                            rec.priority === "Critical" ? "text-red-600" : "text-orange-500"
                          }`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                    </div>
                    <Clock className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 mt-0.5" />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Vendor / Cyber / Activity ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">

            {/* Vendor */}
            <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
              <CardHeader className="px-5 pt-5 pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">Vendor Risk</CardTitle>
                  <Link href="/vendors" className="text-[13px] text-blue-600 hover:text-blue-700 font-medium cursor-pointer">View →</Link>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-4 space-y-0.5">
                {[
                  { label: "Total Vendors",  value: m.activeVendors,   color: "text-slate-900" },
                  { label: "High Risk",      value: m.highRiskVendors, color: "text-red-600"   },
                  { label: "With Docs",      value: data.vendors.filter((v) => v.complianceDocsAvailable).length, color: "text-emerald-600" },
                  { label: "Pending Review", value: data.vendors.filter((v) => !v.complianceDocsAvailable).length, color: "text-amber-600" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-2 border-b border-blue-50 last:border-0">
                    <span className="text-[13px] text-slate-500">{item.label}</span>
                    <span className={`text-[15px] font-bold ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Cyber */}
            <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
              <CardHeader className="px-5 pt-5 pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">Cyber Checks</CardTitle>
                  <Link href="/cyber" className="text-[13px] text-blue-600 hover:text-blue-700 font-medium cursor-pointer">View →</Link>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-4 space-y-0.5">
                {[
                  { label: "Pass",    value: data.cyberChecks.filter((c) => c.status === "Pass").length, color: "text-emerald-600", dot: "bg-emerald-500" },
                  { label: "Warning", value: data.cyberChecks.filter((c) => c.status === "Warning").length, color: "text-amber-600",   dot: "bg-amber-500"   },
                  { label: "Fail",    value: data.cyberChecks.filter((c) => c.status === "Fail").length, color: "text-red-600",     dot: "bg-red-500"     },
                  { label: "Unknown", value: data.cyberChecks.filter((c) => c.status === "Unknown").length, color: "text-slate-400",   dot: "bg-slate-300"   },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-2 border-b border-blue-50 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${item.dot}`} />
                      <span className="text-[13px] text-slate-500">{item.label}</span>
                    </div>
                    <span className={`text-[15px] font-bold ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="border-blue-100 bg-white shadow-none hover:shadow-md hover:shadow-blue-100/60 transition-shadow duration-200">
            <CardHeader className="px-5 pt-5 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-[15px] font-semibold text-slate-900 tracking-tight">Recent Activity</CardTitle>
                <Link href="/audit" className="text-[13px] text-blue-600 hover:text-blue-700 font-medium cursor-pointer">All →</Link>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-4 space-y-3">
              {recentAudit.length === 0 ? (
                <p className="py-8 text-center text-[14px] text-slate-500">
                  Aktivitäten erscheinen, sobald du Daten speicherst.
                </p>
              ) : (
                recentAudit.map((log) => (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-[7px] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium text-slate-800 leading-snug">{log.action}</p>
                      <p className="text-[13px] text-slate-400 mt-0.5">
                        {log.user} ·{" "}
                        {new Date(log.timestamp).toLocaleDateString("de-DE", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── AI Analyst ──────────────────────────────────────── */}
        <AIAnalystPanel />
      </div>
    </div>
  );
}
