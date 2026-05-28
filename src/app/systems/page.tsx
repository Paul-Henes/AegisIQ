"use client";

import { useState, type FormEvent } from "react";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWorkspace } from "@/lib/data/workspace-store";
import { Bot, Plus, Search, ChevronRight, Calendar, User, Cpu } from "lucide-react";
import Link from "next/link";
import type { AISystemType, DeploymentStatus, RiskLevel } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  Production:  "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Staging:     "bg-blue-50    text-blue-700    ring-1 ring-blue-200",
  Development: "bg-slate-100  text-slate-600   ring-1 ring-slate-200",
  Deprecated:  "bg-red-50     text-red-700     ring-1 ring-red-200",
  Pilot:       "bg-purple-50  text-purple-700  ring-1 ring-purple-200",
};

const LEVEL_COUNT_STYLES: Record<RiskLevel, string> = {
  Critical: "bg-red-50    border border-red-200    text-red-700",
  High:     "bg-orange-50 border border-orange-200 text-orange-700",
  Medium:   "bg-amber-50  border border-amber-200  text-amber-700",
  Low:      "bg-emerald-50 border border-emerald-200 text-emerald-700",
};

function scoreColor(s: number) {
  if (s >= 75) return "text-red-600";
  if (s >= 50) return "text-orange-600";
  if (s >= 25) return "text-amber-600";
  return "text-emerald-600";
}

export default function SystemsPage() {
  const { data, addSystem } = useWorkspace();
  const [search, setSearch] = useState("");
  const [filterRisk, setFilterRisk] = useState<string>("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    businessOwner: "",
    department: "",
    purpose: "",
    aiType: "Generative AI" as AISystemType,
    dataUsed: "",
    externalProvider: "",
    criticality: "Medium" as RiskLevel,
    deploymentStatus: "Pilot" as DeploymentStatus,
    tags: "",
  });

  const filtered = data.systems.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase()) ||
      s.businessOwner.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = filterRisk === "All" || s.riskClassification === filterRisk;
    return matchesSearch && matchesRisk;
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim()) return;

    addSystem({
      name: form.name.trim(),
      description: form.description.trim(),
      businessOwner: form.businessOwner.trim(),
      department: form.department.trim(),
      purpose: form.purpose.trim(),
      aiType: form.aiType,
      dataUsed: form.dataUsed.split(",").map((item) => item.trim()).filter(Boolean),
      externalProvider: form.externalProvider.trim() || null,
      criticality: form.criticality,
      deploymentStatus: form.deploymentStatus,
      tags: form.tags.split(",").map((item) => item.trim()).filter(Boolean),
    });
    setForm({
      name: "",
      description: "",
      businessOwner: "",
      department: "",
      purpose: "",
      aiType: "Generative AI",
      dataUsed: "",
      externalProvider: "",
      criticality: "Medium",
      deploymentStatus: "Pilot",
      tags: "",
    });
    setOpen(false);
  }

  const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[15px] text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex-1">
      <Header
        title="AI Systems Inventory"
        subtitle={`${data.systems.length} systems · ${data.systems.filter((s) => s.riskClassification === "High" || s.riskClassification === "Critical").length} require attention`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[15px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Add System
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-[22px] font-bold">AI-System anlegen</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Systemname" required />
                  <input className={inputClass} value={form.businessOwner} onChange={(e) => setForm({ ...form, businessOwner: e.target.value })} placeholder="Business Owner" />
                  <input className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Department" />
                  <input className={inputClass} value={form.externalProvider} onChange={(e) => setForm({ ...form, externalProvider: e.target.value })} placeholder="Provider, optional" />
                  <select className={inputClass} value={form.aiType} onChange={(e) => setForm({ ...form, aiType: e.target.value as AISystemType })}>
                    {["Generative AI", "Predictive Model", "Classification", "NLP / Text", "Computer Vision", "Recommendation System", "Decision Support", "Process Automation"].map((type) => <option key={type}>{type}</option>)}
                  </select>
                  <select className={inputClass} value={form.deploymentStatus} onChange={(e) => setForm({ ...form, deploymentStatus: e.target.value as DeploymentStatus })}>
                    {["Pilot", "Development", "Staging", "Production", "Deprecated"].map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <select className={inputClass} value={form.criticality} onChange={(e) => setForm({ ...form, criticality: e.target.value as RiskLevel })}>
                    {["Low", "Medium", "High", "Critical"].map((level) => <option key={level}>{level}</option>)}
                  </select>
                  <input className={inputClass} value={form.dataUsed} onChange={(e) => setForm({ ...form, dataUsed: e.target.value })} placeholder="Data used, comma separated" />
                </div>
                <textarea className={`${inputClass} min-h-24`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Kurzbeschreibung" />
                <textarea className={`${inputClass} min-h-24`} value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="Business purpose" />
                <input className={inputClass} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags, comma separated" />
                <button type="submit" className="justify-self-end rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
                  System speichern
                </button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-8 space-y-6">

        {/* Summary counts */}
        <div className="grid grid-cols-4 gap-4">
          {(["Critical", "High", "Medium", "Low"] as RiskLevel[]).map((level) => {
            const count = data.systems.filter((s) => s.riskClassification === level).length;
            return (
              <button
                key={level}
                onClick={() => setFilterRisk(filterRisk === level ? "All" : level)}
                className={`rounded-xl p-4 text-left transition-all cursor-pointer ${LEVEL_COUNT_STYLES[level]} ${filterRisk === level ? "ring-2 ring-offset-1" : ""}`}
              >
                <p className="text-[28px] font-bold leading-none">{count}</p>
                <p className="text-[14px] font-semibold mt-1.5">{level} Risk</p>
              </button>
            );
          })}
        </div>

        {/* Search + filter */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex-1 min-w-[220px] max-w-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-sm">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" strokeWidth={1.8} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search systems, owners, departments…"
              className="flex-1 text-[15px] bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center gap-2">
            {(["All", "Low", "Medium", "High", "Critical"] as const).map((level) => (
              <button
                key={level}
                onClick={() => setFilterRisk(level)}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                  filterRisk === level
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200 hover:bg-blue-50"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Systems list */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-blue-100 rounded-2xl p-16 text-center">
            <Bot className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-slate-600 font-semibold text-[16px]">Keine Systeme gefunden</p>
            <p className="text-slate-400 text-[14px] mt-1">Filter oder Suche anpassen</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((sys) => (
              <Link
                key={sys.id}
                href={`/systems/${sys.id}`}
                className={`flex items-center gap-5 bg-white border-l-4 border rounded-2xl px-6 py-5 hover:shadow-md hover:shadow-blue-50 transition-all cursor-pointer group ${
                  sys.riskClassification === "Critical" ? "border-l-red-500 border-red-100" :
                  sys.riskClassification === "High" ? "border-l-orange-500 border-orange-100" :
                  sys.riskClassification === "Medium" ? "border-l-amber-400 border-amber-50" :
                  "border-l-emerald-400 border-emerald-50"
                }`}
              >
                {/* Icon */}
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-blue-600" strokeWidth={1.8} />
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {sys.name}
                    </h3>
                    <span className={`text-[12.5px] font-semibold px-2 py-0.5 rounded-md ${STATUS_STYLES[sys.deploymentStatus]}`}>
                      {sys.deploymentStatus}
                    </span>
                    <RiskBadge level={sys.riskClassification} />
                  </div>
                  <p className="text-[13px] text-slate-400 mt-1 line-clamp-1">{sys.description}</p>
                  <div className="flex items-center gap-5 mt-2.5 flex-wrap">
                    <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                      <User className="w-3.5 h-3.5" strokeWidth={1.7} />{sys.businessOwner}
                    </span>
                    <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                      <Cpu className="w-3.5 h-3.5" strokeWidth={1.7} />{sys.aiType}
                    </span>
                    <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                      <Calendar className="w-3.5 h-3.5" strokeWidth={1.7} />Assessed {sys.lastAssessmentDate}
                    </span>
                  </div>
                </div>

                {/* Category mini-scores */}
                <div className="hidden xl:flex items-center gap-5 flex-shrink-0">
                  {[
                    { label: "Data",       score: sys.riskScore.dataRisk },
                    { label: "Governance", score: sys.riskScore.governanceRisk },
                    { label: "Cyber",      score: sys.riskScore.cyberRisk },
                  ].map((cat) => (
                    <div key={cat.label} className="text-center w-14">
                      <p className="text-[11px] text-slate-400 font-medium mb-0.5">{cat.label}</p>
                      <p className={`text-[16px] font-bold ${scoreColor(cat.score)}`}>{cat.score}</p>
                    </div>
                  ))}
                  <div className="w-px h-8 bg-slate-100 mx-1" />
                </div>

                {/* Overall score */}
                <div className="text-right flex-shrink-0 w-16">
                  <p className="text-[26px] font-bold text-slate-900 leading-none">{sys.riskScore.overall}</p>
                  <p className="text-[13px] text-slate-400 mt-1">Overall</p>
                </div>

                <ChevronRight className="w-4.5 h-4.5 text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
