"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import {
  mockReports,
  mockDashboardMetrics,
  mockAISystems,
  mockVendors,
  mockCompany,
} from "@/lib/data/mock-data";
import { FileText, Download, Printer, Plus, Calendar, User, ChevronRight } from "lucide-react";

export default function ReportsPage() {
  const [showReport, setShowReport] = useState(false);
  const m = mockDashboardMetrics;

  return (
    <div className="flex-1">
      <Header
        title="Executive Reports"
        subtitle="Generate and export executive-ready risk summaries"
        actions={
          <div className="flex gap-2">
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Generate Report
            </button>
          </div>
        }
      />

      <div className="p-8 space-y-6">
        {/* Past Reports */}
        {!showReport && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold text-blue-500 uppercase tracking-widest">Generated Reports</h2>
            </div>
            <div className="space-y-3">
              {mockReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between hover:border-blue-200 transition-all cursor-pointer group"
                  onClick={() => setShowReport(true)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{report.title}</h3>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[13px] text-slate-500 flex items-center gap-1">
                          <User className="w-3 h-3" strokeWidth={2} />{report.generatedBy}
                        </span>
                        <span className="text-[13px] text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" strokeWidth={2} />
                          {new Date(report.generatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                        </span>
                        <span className="text-[12px] bg-blue-50 text-blue-700 ring-1 ring-blue-200 px-2 py-0.5 rounded-md font-semibold">{report.type}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className="text-[22px] font-bold text-slate-900 leading-none">{report.overallRiskScore}</p>
                      <div className="mt-1"><RiskBadge level={report.riskLevel} /></div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>

            <div
              className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all"
              onClick={() => setShowReport(true)}
            >
              <Plus className="w-8 h-8 text-slate-300 mx-auto mb-2" strokeWidth={1.5} />
              <p className="text-[15px] font-semibold text-slate-600">Generate new executive report</p>
              <p className="text-[13px] text-slate-400 mt-1">Creates a formatted summary ready for board or client presentation</p>
            </div>
          </>
        )}

        {/* Generated Report View */}
        {showReport && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setShowReport(false)} className="text-[14px] text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer transition-colors">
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

            {/* Report Document */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden print:shadow-none">
              {/* Report Header */}
              <div className="bg-[#0B1D3A] px-8 py-8">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">Confidential — For Internal Use</p>
                    <h1 className="text-white text-[24px] font-bold mt-2 tracking-tight">AI Governance & Cyber Risk</h1>
                    <h2 className="text-slate-300 text-[18px] font-semibold tracking-tight">Executive Risk Summary</h2>
                    <p className="text-slate-400 text-[13px] mt-2">{mockCompany.name} · Q4 2025 · Generated November 22, 2025</p>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-2xl bg-orange-500 flex items-center justify-center text-[32px] font-bold text-white">
                      {m.overallRiskScore}
                    </div>
                    <p className="text-white text-[14px] font-semibold mt-2">High Risk</p>
                    <p className="text-slate-400 text-[12px]">Overall Score</p>
                  </div>
                </div>
              </div>

              <div className="px-8 py-7 space-y-8">
                {/* Executive Summary */}
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">Executive Summary</h3>
                  <p className="text-[14px] text-slate-600 leading-relaxed">
                    {mockCompany.name} has completed a comprehensive AI governance and cyber risk assessment covering{" "}
                    {mockAISystems.length} AI systems and {mockVendors.length} external vendors. The overall risk score is{" "}
                    <strong className="text-slate-900">{m.overallRiskScore}/100</strong>, classified as <strong className="text-slate-900">High Risk</strong>. This represents a meaningful
                    improvement of 14 points from the prior quarter, reflecting progress on governance controls. However,{" "}
                    <strong className="text-slate-900">{m.criticalRecommendations} critical-priority items</strong> require immediate attention, particularly
                    around the Recruitment Screening Assistant and outstanding cyber hygiene gaps.
                  </p>
                </section>

                {/* Key Metrics */}
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">Key Risk Metrics</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "AI Systems", value: m.totalSystems, sub: `${m.highRiskSystems} high/critical`, color: "text-slate-900" },
                      { label: "Open Actions", value: m.openRecommendations, sub: `${m.criticalRecommendations} critical`, color: "text-red-600" },
                      { label: "Active Vendors", value: m.activeVendors, sub: `${m.highRiskVendors} high risk`, color: "text-slate-900" },
                      { label: "Cyber Pass Rate", value: `${m.cyberPassRate}%`, sub: "10 checks total", color: "text-amber-600" },
                    ].map((item) => (
                      <div key={item.label} className="bg-slate-50 rounded-xl p-4 text-center">
                        <p className={`text-[26px] font-bold leading-none tracking-tight ${item.color}`}>{item.value}</p>
                        <p className="text-[13px] font-semibold text-slate-700 mt-1.5">{item.label}</p>
                        <p className="text-[13px] text-slate-400 mt-0.5">{item.sub}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Top 5 Risks */}
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">Top 5 Risk Findings</h3>
                  <div className="space-y-3">
                    {[
                      { title: "Recruitment AI — EU AI Act High-Risk Gap", risk: "Critical", desc: "Recruitment Screening Assistant (score: 82) likely qualifies as high-risk under EU AI Act. No conformity assessment or bias audit has been completed. Mandatory human oversight is not enforced." },
                      { title: "Vulnerable Software in Production", risk: "Critical", desc: "EOL Node.js 16 and Log4j 2.14 detected in production. These represent active, exploitable vulnerabilities with public CVEs." },
                      { title: "MFA Not Enforced for Administrators", risk: "Critical", desc: "32 administrator accounts lack multi-factor authentication, representing a significant access control exposure." },
                      { title: "Customer AI Processing PII via OpenAI", risk: "High", desc: "Customer Support Chatbot sends customer PII to OpenAI API. DPA is in place but data flow documentation is incomplete." },
                      { title: "DMARC Email Security in Monitoring Mode Only", risk: "Medium", desc: "DMARC policy is set to p=none (monitoring) rather than enforcement, leaving email spoofing attack vector open." },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-slate-100">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 text-white mt-0.5 ${item.risk === "Critical" ? "bg-red-600" : item.risk === "High" ? "bg-orange-500" : "bg-amber-500"}`}>
                          {i + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-[15px] font-semibold text-slate-900">{item.title}</p>
                            <span className={`text-[12px] font-semibold px-1.5 py-0.5 rounded ${item.risk === "Critical" ? "bg-red-100 text-red-700" : item.risk === "High" ? "bg-orange-100 text-orange-700" : "bg-amber-100 text-amber-700"}`}>{item.risk}</span>
                          </div>
                          <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* AI Systems Overview */}
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">AI Systems Overview</h3>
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
                      {mockAISystems.map((sys) => (
                        <tr key={sys.id}>
                          <td className="py-3 text-[15px] font-semibold text-slate-900">{sys.name}</td>
                          <td className="py-3 text-[14px] text-slate-600">{sys.department}</td>
                          <td className="py-3 text-center text-[14px] font-bold text-slate-900">{sys.riskScore.overall}</td>
                          <td className="py-3 text-center">
                            <RiskBadge level={sys.riskClassification} />
                          </td>
                          <td className="py-3 text-[14px] text-slate-600">{sys.deploymentStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>

                {/* Recommended 30/60/90 Day Roadmap */}
                <section>
                  <h3 className="text-[14px] font-semibold text-slate-900 mb-3 pb-2 border-b border-slate-100">Recommended 30 / 60 / 90 Day Roadmap</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      {
                        period: "0–30 Days",
                        color: "border-red-400 bg-red-50",
                        textColor: "text-red-800",
                        items: ["Patch Node.js 16 and Log4j 2.14", "Enforce MFA for all admin accounts", "Add AI transparency disclosure to chatbot"],
                      },
                      {
                        period: "31–60 Days",
                        color: "border-amber-400 bg-amber-50",
                        textColor: "text-amber-800",
                        items: ["Complete bias audit procurement", "Document PII data flows to vendors", "Define human oversight thresholds for AI systems"],
                      },
                      {
                        period: "61–90 Days",
                        color: "border-blue-400 bg-blue-50",
                        textColor: "text-blue-800",
                        items: ["Implement AI incident response playbook", "Extend log retention to 90+ days", "Complete EU AI Act gap assessment for Recruitment AI"],
                      },
                    ].map((phase) => (
                      <div key={phase.period} className={`rounded-xl border-l-4 p-4 ${phase.color}`}>
                        <p className={`text-[13px] font-bold uppercase tracking-widest mb-3 ${phase.textColor}`}>{phase.period}</p>
                        <ul className="space-y-2">
                          {phase.items.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-[13px] text-slate-700 leading-snug">
                              <ChevronRight className="w-3 h-3 text-slate-400 flex-shrink-0 mt-0.5" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Disclaimer */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-[13px] text-slate-500 leading-relaxed">
                    <strong className="text-slate-600">Disclaimer:</strong> This report provides risk signals and governance readiness indicators based on internal assessments.
                    It does not constitute legal compliance certification, security audit, or professional legal advice.
                    All findings should be reviewed with qualified legal, compliance, and security professionals before action is taken.
                    Scores and ratings are for internal risk management visibility only.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
