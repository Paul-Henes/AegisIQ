"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { useWorkspace } from "@/lib/data/workspace-store";
import { FileText, Download, Printer, Plus, Calendar, User, ChevronRight } from "lucide-react";
import type { Report } from "@/lib/types";

export default function ReportsPage() {
  const { data, metrics, generateReport } = useWorkspace();
  const [activeReport, setActiveReport] = useState<Report | null>(null);

  function handleGenerate() {
    const report = generateReport();
    setActiveReport(report);
  }

  const topFindings = data.recommendations
    .filter((rec) => rec.status !== "Resolved")
    .slice(0, 5);

  return (
    <div className="flex-1">
      <Header
        title="Executive Reports"
        subtitle="Generate and export executive-ready risk summaries"
        actions={
          <button
            onClick={handleGenerate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[15px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generate Report
          </button>
        }
      />

      <div className="p-8 space-y-6">
        {!activeReport && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold text-blue-500 uppercase tracking-widest">
                Generated Reports
              </h2>
            </div>

            {data.reports.length === 0 ? (
              <div
                className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all"
                onClick={handleGenerate}
              >
                <Plus className="w-8 h-8 text-slate-300 mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-[15px] font-semibold text-slate-600">
                  Generate first executive report
                </p>
                <p className="text-[13px] text-slate-400 mt-1">
                  The report will use your saved systems, vendors, checks, and actions.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.reports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between hover:border-blue-200 transition-all cursor-pointer group"
                    onClick={() => setActiveReport(report)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" strokeWidth={1.8} />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {report.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-[13px] text-slate-500 flex items-center gap-1">
                            <User className="w-3 h-3" strokeWidth={2} />
                            {report.generatedBy}
                          </span>
                          <span className="text-[13px] text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" strokeWidth={2} />
                            {new Date(report.generatedAt).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                          <span className="text-[12px] bg-blue-50 text-blue-700 ring-1 ring-blue-200 px-2 py-0.5 rounded-md font-semibold">
                            {report.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="text-[22px] font-bold text-slate-900 leading-none">
                          {report.overallRiskScore}
                        </p>
                        <div className="mt-1">
                          <RiskBadge level={report.riskLevel} />
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeReport && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setActiveReport(null)}
                className="text-[14px] text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer transition-colors"
              >
                ← Back to reports
              </button>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-3 py-2 border border-blue-200 text-slate-700 text-[13px] font-semibold rounded-lg hover:bg-blue-50 cursor-pointer transition-colors">
                  <Printer className="w-4 h-4" /> Print
                </button>
                <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                  <Download className="w-4 h-4" /> Export PDF
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden print:shadow-none">
              <div className="bg-[#0B1D3A] px-8 py-8">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">
                      Confidential - For Internal Use
                    </p>
                    <h1 className="text-white text-[24px] font-bold mt-2 tracking-tight">
                      AI Governance & Cyber Risk
                    </h1>
                    <h2 className="text-slate-300 text-[18px] font-semibold tracking-tight">
                      Executive Risk Summary
                    </h2>
                    <p className="text-slate-400 text-[13px] mt-2">
                      {data.company.name || "Workspace"} · Generated{" "}
                      {new Date(activeReport.generatedAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-2xl bg-orange-500 flex items-center justify-center text-[32px] font-bold text-white">
                      {activeReport.overallRiskScore}
                    </div>
                    <p className="text-white text-[14px] font-semibold mt-2">
                      {activeReport.riskLevel} Risk
                    </p>
                    <p className="text-slate-400 text-[12px]">Overall Score</p>
                  </div>
                </div>
              </div>

              <div className="px-8 py-7 space-y-8">
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">
                    Executive Summary
                  </h3>
                  <p className="text-[14px] text-slate-600 leading-relaxed">
                    {data.company.name || "This workspace"} currently tracks{" "}
                    <strong className="text-slate-900">{data.systems.length}</strong> AI systems,{" "}
                    <strong className="text-slate-900">{data.vendors.length}</strong> vendors, and{" "}
                    <strong className="text-slate-900">{metrics.openRecommendations}</strong> open
                    recommendations. The current portfolio risk score is{" "}
                    <strong className="text-slate-900">{metrics.overallRiskScore}/100</strong>, classified
                    as <strong className="text-slate-900">{metrics.riskLevel}</strong>.
                  </p>
                </section>

                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">
                    Key Risk Metrics
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "AI Systems", value: metrics.totalSystems, sub: `${metrics.highRiskSystems} high/critical`, color: "text-slate-900" },
                      { label: "Open Actions", value: metrics.openRecommendations, sub: `${metrics.criticalRecommendations} critical`, color: "text-red-600" },
                      { label: "Active Vendors", value: metrics.activeVendors, sub: `${metrics.highRiskVendors} high risk`, color: "text-slate-900" },
                      { label: "Cyber Pass Rate", value: `${metrics.cyberPassRate}%`, sub: `${data.cyberChecks.length} checks total`, color: "text-amber-600" },
                    ].map((item) => (
                      <div key={item.label} className="bg-slate-50 rounded-xl p-4 text-center">
                        <p className={`text-[26px] font-bold leading-none tracking-tight ${item.color}`}>
                          {item.value}
                        </p>
                        <p className="text-[13px] font-semibold text-slate-700 mt-1.5">{item.label}</p>
                        <p className="text-[13px] text-slate-400 mt-0.5">{item.sub}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">
                    Top Risk Findings
                  </h3>
                  {topFindings.length === 0 ? (
                    <p className="text-[14px] text-slate-500">
                      No open recommendations have been recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {topFindings.map((item, i) => (
                        <div key={item.id} className="flex items-start gap-3 p-4 rounded-xl border border-slate-100">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 text-white mt-0.5 bg-blue-600">
                            {i + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-[15px] font-semibold text-slate-900">{item.title}</p>
                              <span className="text-[12px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                                {item.priority}
                              </span>
                            </div>
                            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">
                    AI Systems Overview
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-[11px] font-bold text-blue-500 uppercase tracking-wide border-b border-slate-100">
                          <th className="text-left py-2.5">System</th>
                          <th className="text-left py-2.5">Department</th>
                          <th className="text-center py-2.5">Score</th>
                          <th className="text-center py-2.5">Risk Level</th>
                          <th className="text-left py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {data.systems.map((sys) => (
                          <tr key={sys.id}>
                            <td className="py-3 text-[15px] font-semibold text-slate-900">{sys.name}</td>
                            <td className="py-3 text-[14px] text-slate-600">{sys.department}</td>
                            <td className="py-3 text-center text-[14px] font-bold text-slate-900">
                              {sys.riskScore.overall}
                            </td>
                            <td className="py-3 text-center">
                              <RiskBadge level={sys.riskClassification} />
                            </td>
                            <td className="py-3 text-[14px] text-slate-600">{sys.deploymentStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
