import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorkspaceProvider } from "@/lib/data/workspace-store";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AegisIQ — AI Governance & Cyber Risk Cockpit",
  description:
    "Assess AI systems, vendor dependencies, cyber exposure, and compliance readiness through explainable risk scoring and executive reporting.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#edf5ff] text-slate-900">
        <TooltipProvider>
          <WorkspaceProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 pt-16 lg:ml-72 lg:pt-0 flex flex-col min-h-screen">
                {children}
              </main>
            </div>
          </WorkspaceProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
