"use client";

import { HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const steps = [
  {
    title: "1. Firmenprofil anlegen",
    text: "Öffne Settings und trage Unternehmen, Region, Ansprechpartner und regulatorische Schwerpunkte ein.",
  },
  {
    title: "2. AI-Systeme erfassen",
    text: "Lege im AI Systems Inventory jedes System mit Zweck, Owner, Datenarten, Provider und Kritikalität an.",
  },
  {
    title: "3. Risiken bewerten",
    text: "Starte in Risk Assessment eine Bewertung. Der Score wird danach direkt im Dashboard und in der Systemdetailseite verwendet.",
  },
  {
    title: "4. Vendors und Cyber Checks ergänzen",
    text: "Füge Anbieter, Datenflüsse, Sicherheitsstatus und manuelle Cyber-Prüfungen hinzu, bis das Cockpit deine echte Lage abbildet.",
  },
  {
    title: "5. Empfehlungen und Report nutzen",
    text: "Erfasse Maßnahmen, priorisiere sie und generiere anschließend einen Executive Report aus deinen eigenen Daten.",
  },
];

export function AppGuideButton() {
  return (
    <Dialog>
      <DialogTrigger
        className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3.5 py-2.5 text-[15px] font-semibold text-slate-700 shadow-sm hover:bg-blue-50 hover:text-blue-700"
        aria-label="Anleitung öffnen"
      >
        <HelpCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Guide</span>
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-6 sm:p-7">
        <DialogHeader>
          <DialogTitle className="text-[24px] font-bold text-slate-950">
            AegisIQ ausfüllen
          </DialogTitle>
          <DialogDescription className="text-[16px] leading-relaxed text-slate-600">
            Das Projekt startet ohne Demo-Daten. Alle Einträge werden lokal in deinem Browser
            gespeichert und können sofort im Tool gepflegt werden.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {steps.map((step) => (
            <div key={step.title} className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <p className="font-semibold text-slate-950">{step.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
