"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockAISystems, mockRiskAssessments, mockFrameworkMappings } from "@/lib/data/mock-data";
import {
  Bot,
  User,
  Building2,
  Cpu,
  Database,
  Calendar,
  ArrowLeft,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface Props {
  params: Promise<{ id: string }>;
}

export default function SystemDetailPage({ params }: Props) {
  const { id } = use(params);
  const system = mockAISystems.find((s) => s.id === id);

  if (!system) notFound();

  const assessment = mockRiskAssessments.find((a) => a.systemId === id);
  const frameworkMaps = mockFrameworkMappings.filter((f) => f.systemId === id);

  const radarData = [
    { subject: "Data Risk", score: system.riskScore.dataRisk },
    { subject: "Governance", score: system.riskScore.governanceRisk },
    { subject: "Cyber Risk", score: system.riskScore.cyberRisk },
    { subject: "Vendor Risk", score: system.riskScore.vendorRisk },
    { subject: "Compliance", score: system.riskScore.complianceRisk },
    { subject: "Operational", score: system.riskScore.operationalRisk },
  ];

  const READINESS_COLORS: Record<string, string> = {
    "Not Started": "bg-red-50 text-red-700 border-red-200",
    Partial: "bg-amber-50 text-amber-700 border-amber-200",
    Adequate: "bg-blue-50 text-blue-700 border-blue-200",
    Strong: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <div className="flex-1">
      <Header
        title={system.name}
        subtitle={`${system.department} · ${system.aiType} · ${system.deploymentStatus}`}
        actions={
          <Link
            href="/systems"
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        }
      />

      <div className="p-6 space-y-6">
        {/* Top Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Risk Score */}
          <Card className="border-slate-200 lg:col-span-1">
            <CardContent className="p-6 text-center">
              <div
                className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-3xl font-bold mb-3 ${
                  system.riskScore.level === "Critical"
                    ? "bg-red-100 text-red-700"
                    : system.riskScore.level === "High"
                    ? "bg-orange-100 text-orange-700"
                    : system.riskScore.level === "Medium"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {system.riskScore.overall}
              </div>
              <RiskBadge level={system.riskScore.level} className="text-sm px-3 py-1" />
              <p className="text-xs text-slate-500 mt-3">Overall Risk Score</p>
              <p className="text-xs text-slate-400 mt-1">Last assessed {system.lastAssessmentDate}</p>

              <div className="mt-4 space-y-2">
                {[
                  { label: "Data Risk", score: system.riskScore.dataRisk },
                  { label: "Governance", score: system.riskScore.governanceRisk },
                  { label: "Cyber Risk", score: system.riskScore.cyberRisk },
                  { label: "Vendor Risk", score: system.riskScore.vendorRisk },
                  { label: "Compliance", score: system.riskScore.complianceRisk },
                  { label: "Operational", score: system.riskScore.operationalRisk },
                ].map((cat) => (
                  <div key={cat.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{cat.label}</span>
                      <span className="font-medium text-slate-900">{cat.score}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${cat.score}%`,
                          backgroundColor:
                            cat.score >= 75 ? "#ef4444" : cat.score >= 50 ? "#f97316" : cat.score >= 25 ? "#f59e0b" : "#10b981",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Radar Chart */}
          <Card className="border-slate-200 lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-900">Risk Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Radar
                    name="Risk Score"
                    dataKey="score"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#f8fafc", fontSize: 12 }}
                    formatter={(value) => [`${value}/100`, "Risk Score"]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* System Details */}
        <Card className="border-blue-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-900">System Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: User, label: "Business Owner", value: system.businessOwner },
                { icon: Building2, label: "Department", value: system.department },
                { icon: Cpu, label: "AI Type", value: system.aiType },
                { icon: Bot, label: "External Provider", value: system.externalProvider ?? "None" },
                { icon: ShieldCheck, label: "Criticality", value: system.criticality },
                { icon: Calendar, label: "Last Assessment", value: system.lastAssessmentDate },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">{item.label}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-5 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2">Purpose</p>
              <p className="text-sm text-slate-700">{system.purpose}</p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500 mb-2">Data Used</p>
              <div className="flex gap-2 flex-wrap">
                {system.dataUsed.map((d) => (
                  <span key={d} className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-md">
                    <Database className="w-3 h-3" />
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Factors */}
        {assessment && (
          <Card className="border-blue-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-slate-900">Assessment Factors</CardTitle>
                <span className="text-xs text-slate-500">Assessed by {assessment.assessedBy} · {assessment.assessedAt}</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assessment.factors.map((factor) => (
                  <div key={factor.id} className="p-4 rounded-lg bg-blue-50/60 border border-blue-100">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-slate-900">{factor.name}</span>
                          <span className="text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded capitalize">{factor.category}</span>
                        </div>
                        <p className="text-xs text-slate-600">{factor.explanation}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={`text-lg font-bold ${factor.score / factor.maxScore >= 0.75 ? "text-red-600" : factor.score / factor.maxScore >= 0.5 ? "text-orange-600" : factor.score / factor.maxScore >= 0.3 ? "text-amber-600" : "text-emerald-600"}`}>
                          {factor.score}/{factor.maxScore}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 w-full bg-white rounded-full h-1.5 border border-slate-100">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${(factor.score / factor.maxScore) * 100}%`,
                          backgroundColor:
                            factor.score / factor.maxScore >= 0.75 ? "#ef4444" : factor.score / factor.maxScore >= 0.5 ? "#f97316" : factor.score / factor.maxScore >= 0.3 ? "#f59e0b" : "#10b981",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {assessment.recommendations.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">Recommended Actions from Assessment</p>
                  <ul className="space-y-2">
                    {assessment.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Framework Mappings */}
        {frameworkMaps.length > 0 && (
          <Card className="border-blue-100">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-slate-900">Framework Mapping</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {frameworkMaps.map((fm) => (
                  <div key={fm.id} className="p-4 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold bg-blue-600 text-white px-2 py-0.5 rounded">{fm.framework}</span>
                          <span className="text-xs text-slate-500 font-mono">{fm.controlId}</span>
                          <span className="text-xs text-slate-700 font-medium">{fm.control}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-2">{fm.gapIndicator}</p>
                        {fm.notes && <p className="text-xs text-slate-400 mt-1 italic">{fm.notes}</p>}
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border flex-shrink-0 ${READINESS_COLORS[fm.readinessLevel]}`}>
                        {fm.readinessLevel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {!assessment && (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-10 text-center">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No detailed assessment on record</p>
            <p className="text-slate-400 text-sm mt-1">Run a full risk assessment to get factor-level scores and recommendations.</p>
            <Link
              href="/assessment"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Start Assessment
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
