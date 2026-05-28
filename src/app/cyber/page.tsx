"use client";

import { useState, type FormEvent } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWorkspace } from "@/lib/data/workspace-store";
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, Plus } from "lucide-react";
import type { CyberCheck } from "@/lib/types";

const STATUS_CONFIG = {
  Pass: {
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badgeBg: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  Warning: {
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    badgeBg: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    dot: "bg-amber-500",
  },
  Fail: {
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    badgeBg: "bg-red-50 text-red-700 ring-1 ring-red-200",
    dot: "bg-red-500",
  },
  Unknown: {
    icon: HelpCircle,
    color: "text-slate-400",
    bg: "bg-slate-50",
    border: "border-slate-200",
    badgeBg: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    dot: "bg-slate-300",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  email: "Email Security",
  web: "Web Security",
  access: "Access Control",
  monitoring: "Monitoring",
  network: "Network",
};

export default function CyberPage() {
  const { data, addCyberCheck } = useWorkspace();
  const checks = data.cyberChecks;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "web" as CyberCheck["category"],
    status: "Unknown" as CyberCheck["status"],
    description: "",
    details: "",
    severity: "Medium" as CyberCheck["severity"],
    recommendation: "",
  });
  const pass = checks.filter((c) => c.status === "Pass").length;
  const warn = checks.filter((c) => c.status === "Warning").length;
  const fail = checks.filter((c) => c.status === "Fail").length;
  const unknown = checks.filter((c) => c.status === "Unknown").length;
  const passRate = checks.length ? Math.round((pass / checks.length) * 100) : 0;

  const categories = [...new Set(checks.map((c) => c.category))];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim()) return;
    addCyberCheck({ ...form, name: form.name.trim() });
    setOpen(false);
    setForm({
      name: "",
      category: "web",
      status: "Unknown",
      description: "",
      details: "",
      severity: "Medium",
      recommendation: "",
    });
  }

  const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[15px] text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex-1">
      <Header
        title="Cyber Risk Checks"
        subtitle={`${checks.length} checks · ${passRate}% pass rate`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[15px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              <Plus className="w-4 h-4" strokeWidth={2} />
              Add Check
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-[22px] font-bold">Cyber Check erfassen</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Check name" required />
                <div className="grid gap-4 sm:grid-cols-3">
                  <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CyberCheck["category"] })}>{["email", "web", "access", "monitoring", "network"].map((item) => <option key={item}>{item}</option>)}</select>
                  <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CyberCheck["status"] })}>{["Pass", "Warning", "Fail", "Unknown"].map((item) => <option key={item}>{item}</option>)}</select>
                  <select className={inputClass} value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as CyberCheck["severity"] })}>{["Low", "Medium", "High", "Critical"].map((item) => <option key={item}>{item}</option>)}</select>
                </div>
                <textarea className={`${inputClass} min-h-20`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
                <textarea className={`${inputClass} min-h-20`} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="Technical details" />
                <textarea className={`${inputClass} min-h-20`} value={form.recommendation} onChange={(e) => setForm({ ...form, recommendation: e.target.value })} placeholder="Recommended action" />
                <button type="submit" className="justify-self-end rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Check speichern</button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-8 space-y-6">
        {/* Status Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Pass", count: pass, ...STATUS_CONFIG.Pass },
            { label: "Warning", count: warn, ...STATUS_CONFIG.Warning },
            { label: "Fail", count: fail, ...STATUS_CONFIG.Fail },
            { label: "Unknown", count: unknown, ...STATUS_CONFIG.Unknown },
          ].map((item) => (
            <Card key={item.label} className="border-blue-100 bg-white shadow-none">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-slate-500">{item.label}</p>
                    <p className={`text-[30px] font-bold mt-1 leading-none tracking-tight ${item.color}`}>{item.count}</p>
                  </div>
                  <item.icon className={`w-8 h-8 ${item.color} opacity-15`} strokeWidth={1.5} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pass Rate Bar */}
        <Card className="border-blue-100 shadow-none">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[15px] font-semibold text-slate-900">Overall Cyber Pass Rate</p>
              <span className={`text-[18px] font-bold leading-none ${passRate >= 75 ? "text-emerald-600" : passRate >= 50 ? "text-amber-600" : "text-red-600"}`}>
                {passRate}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 flex overflow-hidden">
              <div className="bg-emerald-500 h-2.5 transition-all" style={{ width: `${checks.length ? (pass / checks.length) * 100 : 0}%` }} />
              <div className="bg-amber-500 h-2.5 transition-all" style={{ width: `${checks.length ? (warn / checks.length) * 100 : 0}%` }} />
              <div className="bg-red-500 h-2.5 transition-all" style={{ width: `${checks.length ? (fail / checks.length) * 100 : 0}%` }} />
              <div className="bg-slate-300 h-2.5 flex-1" />
            </div>
            <div className="flex gap-5 mt-2.5">
              {[
                { label: "Pass", color: "bg-emerald-500", count: pass },
                { label: "Warning", color: "bg-amber-500", count: warn },
                { label: "Fail", color: "bg-red-500", count: fail },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${item.color}`} />
                  <span className="text-[14px] text-slate-600">{item.label} ({item.count})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Checks by Category */}
        {categories.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
            <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-slate-600 font-semibold text-[16px]">Noch keine Cyber Checks</p>
            <p className="text-slate-400 text-[14px] mt-1">Erfasse manuelle Checks wie MFA, DMARC, CSP oder Logging.</p>
          </div>
        ) : categories.map((cat) => {
          const catChecks = checks.filter((c) => c.category === cat);
          return (
            <div key={cat}>
              <h3 className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-3">
                {CATEGORY_LABELS[cat] ?? cat}
              </h3>
              <div className="space-y-3">
                {catChecks.map((check) => {
                  const config = STATUS_CONFIG[check.status];
                  const StatusIcon = config.icon;
                  return (
                    <div
                      key={check.id}
                      className={`bg-white border-l-4 border rounded-2xl p-5 hover:shadow-md hover:shadow-blue-50 transition-all ${check.status === "Fail" ? "border-l-red-500 border-red-100" : check.status === "Warning" ? "border-l-amber-400 border-amber-100" : "border-l-emerald-400 border-emerald-50"}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.bg}`}>
                          <StatusIcon className={`w-5 h-5 ${config.color}`} strokeWidth={1.8} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-[15px] font-semibold text-slate-900">{check.name}</h4>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[13px] font-semibold ${config.badgeBg}`}>
                                  {check.status}
                                </span>
                                <span className={`text-[13px] font-semibold ${check.severity === "Critical" ? "text-red-600" : check.severity === "High" ? "text-orange-600" : check.severity === "Medium" ? "text-amber-600" : "text-emerald-600"}`}>
                                  {check.severity} severity
                                </span>
                              </div>
                              <p className="text-[14px] text-slate-600 mt-1 leading-relaxed">{check.description}</p>
                            </div>
                          </div>

                          <div className="mt-3 p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Details</p>
                            <p className="text-[14px] text-slate-600 font-mono leading-relaxed">{check.details}</p>
                          </div>

                          {(check.status === "Fail" || check.status === "Warning") && (
                            <div className={`mt-3 p-3 rounded-xl border ${check.status === "Fail" ? "bg-red-50 border-red-100" : "bg-amber-50 border-amber-100"}`}>
                              <p className={`text-[13px] font-semibold mb-1 ${check.status === "Fail" ? "text-red-700" : "text-amber-700"}`}>
                                Recommended Action
                              </p>
                              <p className={`text-[14px] leading-relaxed ${check.status === "Fail" ? "text-red-600" : "text-amber-600"}`}>
                                {check.recommendation}
                              </p>
                            </div>
                          )}

                          <p className="text-[13px] text-slate-400 mt-2.5">Last checked: {check.lastChecked}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
