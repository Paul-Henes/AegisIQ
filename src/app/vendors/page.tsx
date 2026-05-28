"use client";

import { useState, type FormEvent } from "react";
import { Header } from "@/components/layout/Header";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWorkspace } from "@/lib/data/workspace-store";
import {
  Building2,
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Database,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import type { Vendor } from "@/lib/types";

const SECURITY_POSTURE_COLORS: Record<string, string> = {
  Poor: "bg-red-50 text-red-700 ring-1 ring-red-200",
  Basic: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  Adequate: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Strong: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  Excellent: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
};

const AI_INVOLVEMENT_COLORS: Record<string, string> = {
  None: "bg-slate-100 text-slate-600",
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-orange-50 text-orange-700",
  Core: "bg-red-50 text-red-700",
};

export default function VendorsPage() {
  const { data, addVendor } = useWorkspace();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterRisk, setFilterRisk] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    serviceType: "",
    dataProcessed: "",
    aiInvolvement: "Low" as Vendor["aiInvolvement"],
    contractCriticality: "Medium" as Vendor["contractCriticality"],
    securityPosture: "Adequate" as Vendor["securityPosture"],
    region: "",
    subprocessors: "",
    complianceDocsAvailable: true,
    riskScore: 25,
    certifications: "",
    notes: "",
  });

  const filtered = data.vendors.filter((v) => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) || v.serviceType.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = filterRisk === "All" || v.riskRating === filterRisk;
    return matchesSearch && matchesRisk;
  });

  const avgScore = data.vendors.length
    ? Math.round(data.vendors.reduce((s, v) => s + v.riskScore, 0) / data.vendors.length)
    : 0;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim()) return;
    addVendor({
      ...form,
      name: form.name.trim(),
      serviceType: form.serviceType.trim(),
      region: form.region.trim(),
      dataProcessed: form.dataProcessed.split(",").map((item) => item.trim()).filter(Boolean),
      subprocessors: form.subprocessors.split(",").map((item) => item.trim()).filter(Boolean),
      certifications: form.certifications.split(",").map((item) => item.trim()).filter(Boolean),
      notes: form.notes.trim(),
      riskScore: Number(form.riskScore),
    });
    setForm({
      name: "",
      serviceType: "",
      dataProcessed: "",
      aiInvolvement: "Low",
      contractCriticality: "Medium",
      securityPosture: "Adequate",
      region: "",
      subprocessors: "",
      complianceDocsAvailable: true,
      riskScore: 25,
      certifications: "",
      notes: "",
    });
    setOpen(false);
  }

  const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[15px] text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex-1">
      <Header
        title="Vendor Risk Management"
        subtitle={`${data.vendors.length} vendors registered · Average risk score: ${avgScore}`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[15px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              <Plus className="w-4 h-4" />
              Add Vendor
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-[22px] font-bold">Vendor anlegen</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Vendor name" required />
                  <input className={inputClass} value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} placeholder="Service type" />
                  <input className={inputClass} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="Region" />
                  <input className={inputClass} type="number" min={0} max={100} value={form.riskScore} onChange={(e) => setForm({ ...form, riskScore: Number(e.target.value) })} placeholder="Risk score 0-100" />
                  <select className={inputClass} value={form.aiInvolvement} onChange={(e) => setForm({ ...form, aiInvolvement: e.target.value as Vendor["aiInvolvement"] })}>
                    {["None", "Low", "Medium", "High", "Core"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <select className={inputClass} value={form.contractCriticality} onChange={(e) => setForm({ ...form, contractCriticality: e.target.value as Vendor["contractCriticality"] })}>
                    {["Low", "Medium", "High", "Critical"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <select className={inputClass} value={form.securityPosture} onChange={(e) => setForm({ ...form, securityPosture: e.target.value as Vendor["securityPosture"] })}>
                    {["Poor", "Basic", "Adequate", "Strong", "Excellent"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[15px] font-semibold text-slate-700">
                    <input type="checkbox" checked={form.complianceDocsAvailable} onChange={(e) => setForm({ ...form, complianceDocsAvailable: e.target.checked })} />
                    Compliance docs available
                  </label>
                </div>
                <input className={inputClass} value={form.dataProcessed} onChange={(e) => setForm({ ...form, dataProcessed: e.target.value })} placeholder="Data processed, comma separated" />
                <input className={inputClass} value={form.subprocessors} onChange={(e) => setForm({ ...form, subprocessors: e.target.value })} placeholder="Subprocessors, comma separated" />
                <input className={inputClass} value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} placeholder="Certifications, comma separated" />
                <textarea className={`${inputClass} min-h-24`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" />
                <button type="submit" className="justify-self-end rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
                  Vendor speichern
                </button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-8 space-y-6">
        {/* Summary Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Vendors", value: data.vendors.length, color: "text-slate-900" },
            { label: "High Risk", value: data.vendors.filter((v) => v.riskRating === "High" || v.riskRating === "Critical").length, color: "text-red-600" },
            { label: "AI-Involved", value: data.vendors.filter((v) => v.aiInvolvement !== "None").length, color: "text-orange-600" },
            { label: "With Compliance Docs", value: data.vendors.filter((v) => v.complianceDocsAvailable).length, color: "text-emerald-600" },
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
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-blue-100 rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-sm">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendors…"
              className="flex-1 text-[15px] bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <div className="flex gap-2">
            {["All", "Low", "Medium", "High", "Critical"].map((level) => (
              <button
                key={level}
                onClick={() => setFilterRisk(level)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${filterRisk === level ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200"}`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Vendor Cards */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-slate-600 font-semibold text-[16px]">Noch keine Vendors gefunden</p>
            <p className="text-slate-400 text-[14px] mt-1">Lege deinen ersten Anbieter oben rechts an.</p>
          </div>
        ) : (
        <div className="space-y-3">
          {filtered.map((vendor) => (
            <div key={vendor.id} className={`bg-white border-l-4 border rounded-2xl overflow-hidden hover:shadow-md hover:shadow-blue-50 transition-all ${
                vendor.riskRating === "Critical" ? "border-l-red-500 border-red-100" :
                vendor.riskRating === "High" ? "border-l-orange-500 border-orange-100" :
                vendor.riskRating === "Medium" ? "border-l-amber-400 border-amber-50" :
                "border-l-emerald-400 border-emerald-50"
              }`}>
              {/* Main Row */}
              <div
                className="p-5 flex items-center justify-between gap-4 cursor-pointer"
                onClick={() => setExpanded(expanded === vendor.id ? null : vendor.id)}
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-slate-500" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[15px] font-semibold text-slate-900">{vendor.name}</h3>
                      <span className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${AI_INVOLVEMENT_COLORS[vendor.aiInvolvement]}`}>
                        AI: {vendor.aiInvolvement}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[12px] font-semibold ${SECURITY_POSTURE_COLORS[vendor.securityPosture]}`}>
                        {vendor.securityPosture}
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-500 mt-0.5">{vendor.serviceType} · {vendor.region}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-center hidden sm:block">
                    <p className="text-[13px] text-slate-400 mb-0.5">Contract</p>
                    <p className="text-[13px] font-semibold text-slate-700">{vendor.contractCriticality}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {vendor.complianceDocsAvailable ? (
                      <span title="Compliance docs available"><CheckCircle2 className="w-4 h-4 text-emerald-500" strokeWidth={2} /></span>
                    ) : (
                      <span title="Compliance docs missing"><AlertTriangle className="w-4 h-4 text-amber-500" strokeWidth={2} /></span>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-[22px] font-bold text-slate-900 leading-none">{vendor.riskScore}</p>
                    <div className="mt-1"><RiskBadge level={vendor.riskRating} /></div>
                  </div>
                  {expanded === vendor.id ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Expanded Detail */}
              {expanded === vendor.id && (
                <div className="border-t border-slate-100 px-5 py-5 bg-blue-50/40">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-2">Data Processed</p>
                        <div className="flex flex-wrap gap-1.5">
                          {vendor.dataProcessed.map((d) => (
                            <span key={d} className="flex items-center gap-1 text-[12.5px] bg-white text-slate-700 border border-slate-200 px-2.5 py-1 rounded-md">
                              <Database className="w-3 h-3 text-slate-400" />
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-2">Subprocessors</p>
                        <div className="flex flex-wrap gap-1.5">
                          {vendor.subprocessors.map((s) => (
                            <span key={s} className="text-[12.5px] bg-white text-slate-600 border border-blue-100 px-2.5 py-1 rounded-md">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-2">Certifications</p>
                        <div className="flex flex-wrap gap-1.5">
                          {vendor.certifications.map((c) => (
                            <span key={c} className="flex items-center gap-1 text-[12.5px] bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-2.5 py-1 rounded-md">
                              <ShieldCheck className="w-3 h-3" />
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Last Review</p>
                        <p className="text-[14px] text-slate-700 font-medium">{vendor.lastReviewDate}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Notes</p>
                        <p className="text-[14px] text-slate-600 leading-relaxed">{vendor.notes}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
