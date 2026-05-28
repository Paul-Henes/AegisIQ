"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent } from "@/components/ui/card";
import { useWorkspace } from "@/lib/data/workspace-store";
import { BookOpen, AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";

const READINESS_CONFIG: Record<string, { color: string; icon: typeof CheckCircle2; bar: string }> = {
  "Not Started": { color: "bg-red-50 text-red-700 ring-1 ring-red-200", icon: XCircle, bar: "bg-red-500" },
  Partial: { color: "bg-amber-50 text-amber-700 ring-1 ring-amber-200", icon: Clock, bar: "bg-amber-500" },
  Adequate: { color: "bg-blue-50 text-blue-700 ring-1 ring-blue-200", icon: AlertCircle, bar: "bg-blue-500" },
  Strong: { color: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200", icon: CheckCircle2, bar: "bg-emerald-500" },
};

const READINESS_SCORE: Record<string, number> = {
  "Not Started": 0,
  Partial: 33,
  Adequate: 67,
  Strong: 100,
};

const FRAMEWORKS = ["NIST AI RMF", "EU AI Act", "ISO 42001", "GDPR", "Internal Policy"] as const;

const FRAMEWORK_DESCRIPTIONS: Record<string, string> = {
  "NIST AI RMF": "NIST AI Risk Management Framework — voluntary guidance for identifying, measuring, and managing AI risk across GOVERN, MAP, MEASURE, and MANAGE functions.",
  "EU AI Act": "European Union AI Act — regulatory framework classifying AI systems by risk level and imposing requirements for high-risk applications including transparency and oversight obligations.",
  "ISO 42001": "ISO/IEC 42001:2023 — international standard for AI management systems providing guidance on responsible development, deployment, and governance of AI.",
  GDPR: "General Data Protection Regulation — EU regulation governing personal data processing including rights of data subjects and obligations for automated decision-making.",
  "Internal Policy": "Organisation-specific AI usage policies, ethical guidelines, and internal governance controls.",
};

export default function FrameworkPage() {
  const { data } = useWorkspace();
  const [activeFramework, setActiveFramework] = useState<string>("All");

  const mappings = activeFramework === "All"
    ? data.frameworkMappings
    : data.frameworkMappings.filter((m) => m.framework === activeFramework);

  const frameworkStats = FRAMEWORKS.map((fw) => {
    const fwMappings = data.frameworkMappings.filter((m) => m.framework === fw);
    const avgReadiness = fwMappings.length
      ? Math.round(fwMappings.reduce((s, m) => s + READINESS_SCORE[m.readinessLevel], 0) / fwMappings.length)
      : 0;
    const notStarted = fwMappings.filter((m) => m.readinessLevel === "Not Started").length;
    return { framework: fw, count: fwMappings.length, avgReadiness, notStarted };
  });

  return (
    <div className="flex-1">
      <Header
        title="AI Governance Framework Mapping"
        subtitle="Readiness indicators across NIST AI RMF, EU AI Act, ISO 42001, and GDPR — not legal compliance claims"
      />

      <div className="p-8 space-y-6">
        {/* Disclaimer */}
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={2} />
          <p className="text-[14px] text-amber-800 leading-relaxed">
            <span className="font-semibold">Important:</span> This mapping provides risk signals and readiness indicators based on your assessments.
            It does not constitute legal compliance certification. Consult qualified legal and compliance professionals for regulatory obligations.
          </p>
        </div>

        {/* Framework Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {frameworkStats.map((fw) => (
            <Card
              key={fw.framework}
              className={`border-slate-200 hover:border-blue-300 transition-colors cursor-pointer shadow-none ${activeFramework === fw.framework ? "border-blue-400 ring-1 ring-blue-200" : ""}`}
              onClick={() => setActiveFramework(fw.framework === activeFramework ? "All" : fw.framework)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-[15px] font-semibold text-slate-900">{fw.framework}</h4>
                    <p className="text-[13px] text-slate-500 mt-0.5">{fw.count} controls mapped</p>
                  </div>
                  <span className={`text-[20px] font-bold leading-none ${fw.avgReadiness >= 67 ? "text-emerald-600" : fw.avgReadiness >= 33 ? "text-amber-600" : "text-red-600"}`}>
                    {fw.avgReadiness}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: `${fw.avgReadiness}%`,
                      backgroundColor: fw.avgReadiness >= 67 ? "#10b981" : fw.avgReadiness >= 33 ? "#f59e0b" : "#ef4444",
                    }}
                  />
                </div>
                {fw.notStarted > 0 && (
                  <p className="text-[13px] text-red-500 mt-2">{fw.notStarted} control{fw.notStarted > 1 ? "s" : ""} not started</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Framework Filter */}
        <div className="flex gap-2 flex-wrap">
          {(["All", ...FRAMEWORKS] as const).map((fw) => (
            <button
              key={fw}
              onClick={() => setActiveFramework(fw)}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${activeFramework === fw ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200"}`}
            >
              {fw}
            </button>
          ))}
        </div>

        {/* Framework Description */}
        {activeFramework !== "All" && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" strokeWidth={1.8} />
              <p className="text-[14px] text-slate-700 leading-relaxed">{FRAMEWORK_DESCRIPTIONS[activeFramework]}</p>
            </div>
          </div>
        )}

        {/* Mappings Table */}
        <div className="space-y-3">
          {mappings.map((mapping) => {
            const config = READINESS_CONFIG[mapping.readinessLevel];
            const ReadinessIcon = config.icon;
            return (
              <div key={mapping.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-200 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="text-[12px] font-semibold bg-blue-600 text-white px-2 py-0.5 rounded-md">{mapping.framework}</span>
                      <code className="text-[12px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">{mapping.controlId}</code>
                      <span className="text-[15px] font-semibold text-slate-900">{mapping.control}</span>
                    </div>
                    <p className="text-[14px] text-slate-600 mb-2 leading-relaxed">{mapping.gapIndicator}</p>
                    {mapping.notes && (
                      <p className="text-[13px] text-slate-400 italic leading-relaxed">{mapping.notes}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="text-[13px] text-slate-400">System:</span>
                      <span className="text-[13px] font-medium text-slate-600">{mapping.systemName}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold ${config.color}`}>
                      <ReadinessIcon className="w-3.5 h-3.5" strokeWidth={2} />
                      {mapping.readinessLevel}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {mappings.length === 0 && (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
              <p className="text-[14px] font-semibold text-slate-600">No mappings for this framework yet</p>
              <p className="text-[13px] text-slate-400 mt-1">Complete risk assessments to generate framework mappings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
