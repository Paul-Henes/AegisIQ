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
import { Lightbulb, Search, TrendingDown, Calendar, User, Plus } from "lucide-react";
import type { Recommendation } from "@/lib/types";

const PRIORITY_STYLES: Record<string, string> = {
  Critical: "bg-red-50    text-red-700    ring-1 ring-red-200",
  High:     "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  Medium:   "bg-amber-50  text-amber-700  ring-1 ring-amber-200",
  Low:      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
};

const STATUS_STYLES: Record<string, string> = {
  "Open":          "bg-slate-100   text-slate-600   ring-1 ring-slate-200",
  "In Progress":   "bg-blue-50     text-blue-700    ring-1 ring-blue-200",
  "Resolved":      "bg-emerald-50  text-emerald-700 ring-1 ring-emerald-200",
  "Accepted Risk": "bg-purple-50   text-purple-700  ring-1 ring-purple-200",
};

const CATEGORY_STYLE: Record<string, { bg: string; text: string; letter: string }> = {
  governance:   { bg: "bg-purple-100", text: "text-purple-700", letter: "G" },
  data:         { bg: "bg-blue-100",   text: "text-blue-700",   letter: "D" },
  cyber:        { bg: "bg-red-100",    text: "text-red-700",    letter: "C" },
  vendor:       { bg: "bg-orange-100", text: "text-orange-700", letter: "V" },
  compliance:   { bg: "bg-amber-100",  text: "text-amber-700",  letter: "Co" },
  operational:  { bg: "bg-slate-100",  text: "text-slate-600",  letter: "O" },
};

export default function RecommendationsPage() {
  const { data, addRecommendation } = useWorkspace();
  const [search, setSearch]               = useState("");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterStatus, setFilterStatus]   = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    affectedSystemName: "",
    priority: "Medium" as Recommendation["priority"],
    estimatedEffort: "Medium" as Recommendation["estimatedEffort"],
    expectedRiskReduction: 5,
    owner: "",
    status: "Open" as Recommendation["status"],
    dueDate: "",
    category: "governance" as Recommendation["category"],
  });

  const filtered = data.recommendations.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch = r.title.toLowerCase().includes(q) || r.affectedSystemName.toLowerCase().includes(q);
    const matchPriority = filterPriority === "All" || r.priority === filterPriority;
    const matchStatus   = filterStatus   === "All" || r.status   === filterStatus;
    return matchSearch && matchPriority && matchStatus;
  });

  const openCount     = data.recommendations.filter((r) => r.status === "Open").length;
  const inProgCount   = data.recommendations.filter((r) => r.status === "In Progress").length;
  const critCount     = data.recommendations.filter((r) => r.priority === "Critical").length;
  const totalReduce   = data.recommendations.reduce((s, r) => s + r.expectedRiskReduction, 0);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const system = data.systems.find((item) => item.name === form.affectedSystemName);
    addRecommendation({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      affectedSystemId: system?.id ?? null,
      affectedVendorId: null,
      affectedSystemName: form.affectedSystemName || "Portfolio",
      expectedRiskReduction: Number(form.expectedRiskReduction),
      owner: form.owner.trim() || "Unassigned",
      dueDate: form.dueDate || new Date().toISOString().slice(0, 10),
    });
    setOpen(false);
    setForm({
      title: "",
      description: "",
      affectedSystemName: "",
      priority: "Medium",
      estimatedEffort: "Medium",
      expectedRiskReduction: 5,
      owner: "",
      status: "Open",
      dueDate: "",
      category: "governance",
    });
  }

  const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-[15px] text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="flex-1">
      <Header
        title="Recommendations"
        subtitle={`${data.recommendations.length} total · ${critCount} critical · ${openCount} open`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[15px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
              <Plus className="w-4 h-4" />
              Add Action
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-[22px] font-bold">Maßnahme erfassen</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" required />
                <textarea className={`${inputClass} min-h-24`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={inputClass} list="systems-list" value={form.affectedSystemName} onChange={(e) => setForm({ ...form, affectedSystemName: e.target.value })} placeholder="Affected system or Portfolio" />
                  <datalist id="systems-list">{data.systems.map((system) => <option key={system.id} value={system.name} />)}</datalist>
                  <input className={inputClass} value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} placeholder="Owner" />
                  <input className={inputClass} type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                  <input className={inputClass} type="number" min={0} max={100} value={form.expectedRiskReduction} onChange={(e) => setForm({ ...form, expectedRiskReduction: Number(e.target.value) })} placeholder="Risk reduction pts" />
                  <select className={inputClass} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Recommendation["priority"] })}>{["Low", "Medium", "High", "Critical"].map((item) => <option key={item}>{item}</option>)}</select>
                  <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Recommendation["status"] })}>{["Open", "In Progress", "Resolved", "Accepted Risk"].map((item) => <option key={item}>{item}</option>)}</select>
                  <select className={inputClass} value={form.estimatedEffort} onChange={(e) => setForm({ ...form, estimatedEffort: e.target.value as Recommendation["estimatedEffort"] })}>{["Low", "Medium", "High"].map((item) => <option key={item}>{item}</option>)}</select>
                  <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Recommendation["category"] })}>{Object.keys(CATEGORY_STYLE).map((item) => <option key={item}>{item}</option>)}</select>
                </div>
                <button type="submit" className="justify-self-end rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Maßnahme speichern</button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-8 space-y-6">

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Open",              value: openCount,      color: "text-slate-900"   },
            { label: "In Progress",       value: inProgCount,    color: "text-blue-600"    },
            { label: "Critical Priority", value: critCount,      color: "text-red-600"     },
            { label: "Est. Risk Reduction", value: `${totalReduce} pts`, color: "text-emerald-600" },
          ].map((item) => (
            <Card key={item.label} className="border-blue-100 bg-white shadow-none">
              <CardContent className="px-5 py-4">
                <p className="text-[13px] text-slate-500 font-medium">{item.label}</p>
                <p className={`text-[28px] font-bold leading-tight mt-1 ${item.color}`}>{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex-1 min-w-[220px] max-w-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-sm">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" strokeWidth={1.8} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recommendations…"
              className="flex-1 text-[15px] bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {["All","Critical","High","Medium","Low"].map((p) => (
              <button key={p} onClick={() => setFilterPriority(p)}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${filterPriority === p ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200"}`}>
                {p}
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap">
            {["All","Open","In Progress","Resolved"].map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${filterStatus === s ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-200"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
            <Lightbulb className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-slate-600 font-semibold text-[16px]">Keine Empfehlungen gefunden</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((rec) => {
              const cat = CATEGORY_STYLE[rec.category];
              return (
                <div
                  key={rec.id}
                  className={`bg-white border-l-4 border rounded-2xl px-6 py-5 hover:shadow-md hover:shadow-blue-50 transition-all ${
                    rec.priority === "Critical" ? "border-l-red-500 border-red-100" :
                    rec.priority === "High" ? "border-l-orange-500 border-orange-100" : "border-l-blue-200 border-blue-50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Category chip */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-[14px] font-bold ${cat.bg} ${cat.text}`}>
                      {cat.letter}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Title row */}
                      <div className="flex items-start gap-2.5 flex-wrap">
                        <h3 className="text-[15px] font-semibold text-slate-900 leading-snug flex-1">
                          {rec.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-[12.5px] font-semibold px-2.5 py-1 rounded-lg ${PRIORITY_STYLES[rec.priority]}`}>
                            {rec.priority}
                          </span>
                          <span className={`text-[12.5px] font-semibold px-2.5 py-1 rounded-lg ${STATUS_STYLES[rec.status]}`}>
                            {rec.status}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">{rec.description}</p>

                      {/* Meta row */}
                      <div className="flex items-center gap-6 mt-3.5 flex-wrap">
                        <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                          <User className="w-3.5 h-3.5" strokeWidth={1.7} />
                          {rec.owner}
                        </span>
                        <span className="flex items-center gap-1.5 text-[13px] text-slate-400">
                          <Calendar className="w-3.5 h-3.5" strokeWidth={1.7} />
                          Due {rec.dueDate}
                        </span>
                        <span className="flex items-center gap-1.5 text-[13px] text-emerald-600 font-semibold">
                          <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} />
                          −{rec.expectedRiskReduction} pts
                        </span>
                        <span className="text-[13px] text-slate-400">
                          Effort:{" "}
                          <span className={`font-semibold ${rec.estimatedEffort === "High" ? "text-red-500" : rec.estimatedEffort === "Medium" ? "text-amber-500" : "text-emerald-600"}`}>
                            {rec.estimatedEffort}
                          </span>
                        </span>
                        <span className="text-[13px] text-slate-400 capitalize">
                          {rec.affectedSystemName}
                        </span>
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
