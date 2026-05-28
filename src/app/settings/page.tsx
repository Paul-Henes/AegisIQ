"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkspace } from "@/lib/data/workspace-store";
import { Building2, User, Shield, Save, CheckCircle2 } from "lucide-react";
import type { Company } from "@/lib/types";

export default function SettingsPage() {
  const { data, updateCompany, resetWorkspace } = useWorkspace();
  const [form, setForm] = useState<Company>({ ...data.company });
  const [saved, setSaved] = useState(false);

  function handleChange(field: keyof Company, value: string | string[]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function handleSave() {
    updateCompany(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const inputClass = "w-full px-3.5 py-2.5 text-[14px] border border-slate-200 rounded-lg bg-white text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400";
  const selectClass = `${inputClass} cursor-pointer`;

  return (
    <div className="flex-1">
      <Header
        title="Settings"
        subtitle="Company profile and governance preferences"
        actions={
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Saved" : "Save Changes"}
          </button>
        }
      />

      <div className="p-8 space-y-6 max-w-2xl">
        {/* Company Profile */}
        <Card className="border-blue-100 shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
              <CardTitle className="text-[15px] font-semibold text-slate-900">Company Profile</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Company Name</label>
              <input
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={inputClass}
                placeholder="Enter company name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Industry</label>
                <select value={form.industry} onChange={(e) => handleChange("industry", e.target.value)} className={selectClass}>
                  {["Financial Services", "Healthcare", "Technology", "Retail", "Manufacturing", "Legal", "Consulting", "Government", "Education", "Other"].map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Company Size</label>
                <select value={form.size} onChange={(e) => handleChange("size", e.target.value as Company["size"])} className={selectClass}>
                  {(["1-10", "11-50", "51-200", "201-500", "500+"] as const).map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Main Region</label>
              <select value={form.mainRegion} onChange={(e) => handleChange("mainRegion", e.target.value)} className={selectClass}>
                {["European Union", "United Kingdom", "United States", "Asia-Pacific", "Global"].map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Governance Preferences */}
        <Card className="border-blue-100 shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
              <CardTitle className="text-[15px] font-semibold text-slate-900">Governance Preferences</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-2">Risk Appetite</label>
              <div className="flex gap-3">
                {(["Conservative", "Moderate", "Aggressive"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleChange("riskAppetite", opt)}
                    className={`flex-1 py-2.5 rounded-lg text-[13px] font-semibold border transition-all cursor-pointer ${form.riskAppetite === opt ? "bg-blue-600 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <p className="text-[13px] text-slate-400 mt-2 leading-relaxed">
                {form.riskAppetite === "Conservative" ? "Flags any risk above Low for immediate action." : form.riskAppetite === "Moderate" ? "Escalates Medium and above risks. Accepts Low risk as business-as-usual." : "Only escalates High and Critical risks. Accepts Medium as operational."}
              </p>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Preferred Governance Framework Focus</label>
              <select value={form.preferredFramework} onChange={(e) => handleChange("preferredFramework", e.target.value)} className={selectClass}>
                {["NIST AI RMF", "EU AI Act", "ISO 42001", "GDPR", "Mixed / All Frameworks"].map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-2">Regulatory Exposure</label>
              <div className="flex flex-wrap gap-2">
                {["GDPR", "EU AI Act", "SOC 2", "ISO 27001", "PCI-DSS", "HIPAA", "CCPA", "NIS2"].map((reg) => {
                  const active = form.regulatoryExposure.includes(reg);
                  return (
                    <button
                      key={reg}
                      onClick={() =>
                        handleChange(
                          "regulatoryExposure",
                          active ? form.regulatoryExposure.filter((r) => r !== reg) : [...form.regulatoryExposure, reg]
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold border transition-all cursor-pointer ${active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
                    >
                      {reg}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="border-blue-100 shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
              <CardTitle className="text-[15px] font-semibold text-slate-900">Primary Contact</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Contact Person</label>
              <input
                value={form.contactPerson}
                onChange={(e) => handleChange("contactPerson", e.target.value)}
                className={inputClass}
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
                className={inputClass}
                placeholder="email@company.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Platform Info */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
          <p className="text-[14px] font-semibold text-slate-700 mb-2">About AegisIQ</p>
          <p className="text-[13px] text-slate-500 leading-relaxed">
            AegisIQ provides AI governance readiness indicators, cyber risk signals, and vendor risk assessment support.
            It is designed to support internal risk management decisions and is not a substitute for professional legal,
            compliance, or cybersecurity advice.
          </p>
          <div className="flex gap-4 mt-3">
            <span className="text-[13px] text-slate-400">Version 1.0.0</span>
            <span className="text-[13px] text-slate-400">·</span>
            <span className="text-[13px] text-slate-400">Build: MVP</span>
          </div>
        </div>

        <div className="p-5 bg-red-50 border border-red-200 rounded-2xl">
          <p className="text-[14px] font-semibold text-red-800 mb-2">Workspace zurücksetzen</p>
          <p className="text-[13px] text-red-700 leading-relaxed">
            Entfernt alle lokal gespeicherten Systeme, Vendors, Assessments, Empfehlungen, Reports und Einstellungen aus diesem Browser.
          </p>
          <button
            onClick={() => {
              if (window.confirm("Alle lokalen AegisIQ-Daten wirklich löschen?")) {
                resetWorkspace();
                setForm({ ...data.company, name: "", contactPerson: "", contactEmail: "" });
              }
            }}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-red-700"
          >
            Lokale Daten löschen
          </button>
        </div>
      </div>
    </div>
  );
}
