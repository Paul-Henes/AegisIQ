"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkspace } from "@/lib/data/workspace-store";
import { buildRiskScore } from "@/lib/scoring/risk-scoring";
import type { RiskFactor } from "@/lib/types";
import { Bot, ChevronRight, ChevronLeft, CheckCircle2, Save } from "lucide-react";

const ASSESSMENT_FACTORS: { id: string; name: string; category: RiskFactor["category"]; description: string; weight: number }[] = [
  { id: "data-sensitivity", name: "Data Sensitivity", category: "data", description: "How sensitive is the data processed by this system? Consider PII, financial data, health data, etc.", weight: 0.2 },
  { id: "model-transparency", name: "Model Transparency", category: "governance", description: "Is the model's decision-making process understandable and explainable to relevant stakeholders?", weight: 0.15 },
  { id: "human-oversight", name: "Human Oversight", category: "governance", description: "Are human review and override mechanisms defined and actively used for material decisions?", weight: 0.15 },
  { id: "bias-risk", name: "Bias Risk", category: "governance", description: "What is the likelihood that this system produces biased or unfair outputs that could disadvantage individuals or groups?", weight: 0.1 },
  { id: "security-exposure", name: "Security Exposure", category: "cyber", description: "How exposed is this system to cyber threats including prompt injection, API abuse, or unauthorised access?", weight: 0.2 },
  { id: "vendor-dependency", name: "Vendor Dependency", category: "vendor", description: "How dependent is this system on a single external AI vendor or API provider?", weight: 0.1 },
  { id: "regulatory-relevance", name: "Regulatory Relevance", category: "compliance", description: "To what extent does this system trigger regulatory obligations (GDPR, EU AI Act, sector-specific rules)?", weight: 0.1 },
  { id: "explainability", name: "Explainability to Users", category: "governance", description: "Can the system explain its outputs to end users in an accessible way?", weight: 0.1 },
  { id: "incident-readiness", name: "Incident Response Readiness", category: "operational", description: "Is there a documented and tested process for responding to failures or harmful outputs from this system?", weight: 0.1 },
  { id: "auditability", name: "Auditability", category: "compliance", description: "Can system decisions, inputs and outputs be audited retrospectively with adequate logging?", weight: 0.1 },
  { id: "user-impact", name: "User Impact", category: "operational", description: "How significantly could system errors or failures affect end users, employees, or customers?", weight: 0.1 },
  { id: "business-criticality", name: "Business Criticality", category: "operational", description: "How critical is this system to core business operations? What is the impact of downtime or failure?", weight: 0.1 },
];

const SCORE_LABELS: Record<number, string> = {
  1: "Minimal / Well controlled",
  2: "Low",
  3: "Moderate",
  4: "High",
  5: "Critical / No controls",
};

type Step = "select" | "assess" | "results";

export default function AssessmentPage() {
  const { data, saveAssessment } = useWorkspace();
  const [step, setStep] = useState<Step>("select");
  const [selectedSystem, setSelectedSystem] = useState<string>("");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof buildRiskScore> | null>(null);

  const system = data.systems.find((s) => s.id === selectedSystem);
  const completedFactors = Object.keys(scores).length;
  const totalFactors = ASSESSMENT_FACTORS.length;

  function handleScore(factorId: string, score: number) {
    setScores((prev) => ({ ...prev, [factorId]: score }));
  }

  function handleCalculate() {
    const factors: RiskFactor[] = ASSESSMENT_FACTORS.map((f) => ({
      id: f.id,
      name: f.name,
      category: f.category,
      score: scores[f.id] ?? 1,
      maxScore: 5,
      explanation: notes[f.id] ?? "",
      weight: f.weight,
    }));
    const riskScore = buildRiskScore(factors);
    setResult(riskScore);
    if (system) {
      const recommendations = factors
        .filter((factor) => factor.score >= 4)
        .map((factor) => `Reduce ${factor.name.toLowerCase()} risk for ${system.name}`);
      saveAssessment(system.id, factors, riskScore, recommendations);
    }
    setStep("results");
  }

  return (
    <div className="flex-1">
      <Header
        title="Risk Assessment Engine"
        subtitle="Evaluate an AI system across 12 risk dimensions to generate an explainable score"
      />

      <div className="p-8 space-y-6">
        {/* Step Indicator */}
        <div className="flex items-center gap-2">
          {([
            { key: "select", label: "1. Select System" },
            { key: "assess", label: "2. Score Factors" },
            { key: "results", label: "3. Review Results" },
          ] as { key: Step; label: string }[]).map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${step === s.key ? "bg-blue-600 text-white" : (step === "assess" && i === 0) || step === "results" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-blue-50 text-blue-600"}`}>
                {((step === "assess" && i === 0) || step === "results") && i < (step === "results" ? 2 : 1) ? (
                  <CheckCircle2 className="w-3 h-3" strokeWidth={2.5} />
                ) : null}
                {s.label}
              </div>
              {i < 2 && <ChevronRight className="w-4 h-4 text-slate-300" />}
            </div>
          ))}
        </div>

        {/* Step 1: Select System */}
        {step === "select" && (
          <div className="space-y-4">
            <p className="text-[14px] text-slate-600">Select an AI system to assess:</p>
            <div className="grid gap-3">
              {data.systems.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                  <Bot className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-[16px] font-semibold text-slate-700">Noch keine AI-Systeme vorhanden</p>
                  <p className="text-[14px] text-slate-500 mt-1">Lege zuerst im AI Systems Inventory ein System an.</p>
                </div>
              ) : data.systems.map((sys) => (
                <button
                  key={sys.id}
                  onClick={() => { setSelectedSystem(sys.id); setScores({}); }}
                  className={`flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${selectedSystem === sys.id ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-blue-600" strokeWidth={1.8} />
                    </div>
                    <div>
                      <p className="text-[15px] font-semibold text-slate-900">{sys.name}</p>
                      <p className="text-[13px] text-slate-500 mt-0.5">{sys.department} · Last assessed {sys.lastAssessmentDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge level={sys.riskClassification} />
                    {selectedSystem === sys.id && <CheckCircle2 className="w-4 h-4 text-blue-600" strokeWidth={2} />}
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => selectedSystem && setStep("assess")}
              disabled={!selectedSystem}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Start Assessment <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Score Factors */}
        {step === "assess" && system && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[15px] font-semibold text-slate-900">Assessing: {system.name}</p>
                <p className="text-[13px] text-slate-500 mt-0.5">{completedFactors} of {totalFactors} factors scored</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-slate-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${(completedFactors / totalFactors) * 100}%` }} />
                </div>
                <span className="text-[13px] text-slate-500">{Math.round((completedFactors / totalFactors) * 100)}%</span>
              </div>
            </div>

            <div className="space-y-4">
              {ASSESSMENT_FACTORS.map((factor) => (
                <Card key={factor.id} className={`border-blue-100 shadow-none ${scores[factor.id] ? "border-l-4 border-l-blue-500" : ""}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-[15px] font-semibold text-slate-900">{factor.name}</h4>
                          <span className="text-[12px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold capitalize">{factor.category}</span>
                        </div>
                        <p className="text-[14px] text-slate-600 mt-1 leading-relaxed">{factor.description}</p>
                      </div>
                      {scores[factor.id] && (
                        <span className={`text-[16px] font-bold flex-shrink-0 ${scores[factor.id] >= 4 ? "text-red-600" : scores[factor.id] >= 3 ? "text-amber-600" : "text-emerald-600"}`}>
                          {scores[factor.id]}/5
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          onClick={() => handleScore(factor.id, score)}
                          className={`py-2.5 px-1 rounded-xl border text-[13px] font-semibold transition-all cursor-pointer text-center ${
                            scores[factor.id] === score
                              ? score >= 4 ? "bg-red-600 border-red-600 text-white" : score >= 3 ? "bg-amber-500 border-amber-500 text-white" : "bg-emerald-600 border-emerald-600 text-white"
                              : "border-slate-200 text-slate-600 hover:border-slate-400 hover:bg-blue-50"
                          }`}
                        >
                          <div className="font-bold">{score}</div>
                          <div className="text-[10.5px] leading-tight mt-0.5 hidden sm:block opacity-70">{score === 1 ? "Min" : score === 5 ? "Max" : ""}</div>
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between text-[13px] text-slate-400 mt-1.5 px-0.5">
                      <span>Minimal risk</span>
                      <span>Critical risk</span>
                    </div>

                    {scores[factor.id] && (
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">{SCORE_LABELS[scores[factor.id]]}</p>
                    )}

                    <textarea
                      value={notes[factor.id] ?? ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [factor.id]: e.target.value }))}
                      placeholder="Add context or evidence for this score (optional)…"
                      className="mt-3 w-full text-[14px] text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 resize-none outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 h-16 transition-all"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button onClick={() => setStep("select")} className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 text-[13px] font-semibold rounded-lg hover:bg-blue-50 transition-colors cursor-pointer">
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={handleCalculate}
                disabled={completedFactors < totalFactors}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Calculate Risk Score
                {completedFactors < totalFactors && <span className="text-[13px] opacity-80">({totalFactors - completedFactors} remaining)</span>}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === "results" && result && system && (
          <div className="space-y-6">
            <div className="bg-[#0B1D3A] rounded-2xl p-7 flex items-center gap-6">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-[32px] font-bold flex-shrink-0 ${result.level === "Critical" ? "bg-red-600" : result.level === "High" ? "bg-orange-500" : result.level === "Medium" ? "bg-amber-500" : "bg-emerald-500"} text-white`}>
                {result.overall}
              </div>
              <div>
                <p className="text-slate-400 text-[13px]">Assessment Complete — {system.name}</p>
                <h2 className="text-white text-[26px] font-bold mt-1 tracking-tight">{result.level} Risk</h2>
                <p className="text-slate-400 text-[13px] mt-1">
                  Score: {result.overall}/100 · {result.level === "Low" ? "0–24" : result.level === "Medium" ? "25–49" : result.level === "High" ? "50–74" : "75–100"} range
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: "Data Risk", score: result.dataRisk, weight: "20%" },
                { label: "Governance Risk", score: result.governanceRisk, weight: "20%" },
                { label: "Cyber Risk", score: result.cyberRisk, weight: "20%" },
                { label: "Vendor Risk", score: result.vendorRisk, weight: "15%" },
                { label: "Compliance Risk", score: result.complianceRisk, weight: "15%" },
                { label: "Operational Risk", score: result.operationalRisk, weight: "10%" },
              ].map((cat) => (
                <Card key={cat.label} className="border-blue-100 shadow-none">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <div>
                        <p className="text-[13px] font-semibold text-slate-700">{cat.label}</p>
                        <p className="text-[13px] text-slate-400">Weight: {cat.weight}</p>
                      </div>
                      <span className={`text-[20px] font-bold leading-none ${cat.score >= 75 ? "text-red-600" : cat.score >= 50 ? "text-orange-600" : cat.score >= 25 ? "text-amber-600" : "text-emerald-600"}`}>
                        {cat.score}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${cat.score}%`,
                          backgroundColor: cat.score >= 75 ? "#ef4444" : cat.score >= 50 ? "#f97316" : cat.score >= 25 ? "#f59e0b" : "#10b981",
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-blue-100 shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="text-[15px] font-semibold text-slate-900">Score Methodology</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[14px] text-slate-600 leading-relaxed">
                  Each factor was scored 1–5 (1 = minimal risk, 5 = critical risk). Category scores are averaged from contributing factors, then weighted:
                  Data (20%), Governance (20%), Cyber (20%), Vendor (15%), Compliance (15%), Operational (10%).
                  The overall score is a weighted average mapped to Low (0–24), Medium (25–49), High (50–74), or Critical (75–100).
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <button onClick={() => { setStep("select"); setResult(null); }} className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 text-[13px] font-semibold rounded-lg hover:bg-blue-50 transition-colors cursor-pointer">
                <ChevronLeft className="w-4 h-4" /> New Assessment
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
                <Save className="w-4 h-4" /> Save Assessment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
