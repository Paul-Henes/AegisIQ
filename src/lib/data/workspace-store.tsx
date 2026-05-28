"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AISystem,
  AuditLog,
  Company,
  CyberCheck,
  DashboardMetrics,
  FrameworkMapping,
  Recommendation,
  Report,
  RiskAssessment,
  RiskFactor,
  RiskLevel,
  RiskScore,
  Vendor,
} from "@/lib/types";

const STORAGE_KEY = "aegisiq.workspace.v1";

export interface WorkspaceData {
  company: Company;
  systems: AISystem[];
  vendors: Vendor[];
  recommendations: Recommendation[];
  cyberChecks: CyberCheck[];
  frameworkMappings: FrameworkMapping[];
  auditLogs: AuditLog[];
  assessments: RiskAssessment[];
  reports: Report[];
}

type NewSystemInput = Omit<
  AISystem,
  "id" | "riskClassification" | "lastAssessmentDate" | "riskScore"
>;

type NewVendorInput = Omit<Vendor, "id" | "riskRating" | "riskScore" | "lastReviewDate"> & {
  riskScore: number;
};

type NewRecommendationInput = Omit<Recommendation, "id">;
type NewCyberCheckInput = Omit<CyberCheck, "id" | "lastChecked">;

interface WorkspaceContextValue {
  data: WorkspaceData;
  metrics: DashboardMetrics;
  hydrated: boolean;
  updateCompany: (company: Company) => void;
  addSystem: (system: NewSystemInput) => void;
  updateSystemRisk: (systemId: string, riskScore: RiskScore) => void;
  addVendor: (vendor: NewVendorInput) => void;
  addRecommendation: (recommendation: NewRecommendationInput) => void;
  addCyberCheck: (check: NewCyberCheckInput) => void;
  saveAssessment: (
    systemId: string,
    factors: RiskFactor[],
    riskScore: RiskScore,
    recommendations: string[],
    notes?: string
  ) => void;
  generateReport: () => Report;
  resetWorkspace: () => void;
}

const emptyCompany: Company = {
  id: "company",
  name: "",
  industry: "Other",
  size: "1-10",
  riskAppetite: "Moderate",
  regulatoryExposure: [],
  mainRegion: "Global",
  preferredFramework: "NIST AI RMF",
  contactPerson: "",
  contactEmail: "",
};

const emptyWorkspace: WorkspaceData = {
  company: emptyCompany,
  systems: [],
  vendors: [],
  recommendations: [],
  cyberChecks: [],
  frameworkMappings: [],
  auditLogs: [],
  assessments: [],
  reports: [],
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function id(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function riskLevel(score: number): RiskLevel {
  if (score >= 75) return "Critical";
  if (score >= 50) return "High";
  if (score >= 25) return "Medium";
  return "Low";
}

function emptyRiskScore(): RiskScore {
  return {
    overall: 0,
    level: "Low",
    dataRisk: 0,
    governanceRisk: 0,
    cyberRisk: 0,
    vendorRisk: 0,
    complianceRisk: 0,
    operationalRisk: 0,
  };
}

function audit(
  action: string,
  actionType: AuditLog["actionType"],
  affectedObject: string,
  affectedObjectType: AuditLog["affectedObjectType"],
  details = ""
): AuditLog {
  return {
    id: id("audit"),
    timestamp: new Date().toISOString(),
    user: "Workspace User",
    action,
    actionType,
    affectedObject,
    affectedObjectType,
    details,
  };
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildMetrics(data: WorkspaceData): DashboardMetrics {
  const systems = data.systems;
  const riskScores = systems.map((system) => system.riskScore.overall);
  const overallRiskScore = average(riskScores);
  const pass = data.cyberChecks.filter((check) => check.status === "Pass").length;
  const cyberPassRate = data.cyberChecks.length
    ? Math.round((pass / data.cyberChecks.length) * 100)
    : 0;

  return {
    overallRiskScore,
    riskLevel: riskLevel(overallRiskScore),
    totalSystems: systems.length,
    highRiskSystems: systems.filter((system) =>
      ["High", "Critical"].includes(system.riskClassification)
    ).length,
    openComplianceGaps:
      data.frameworkMappings.filter((mapping) => mapping.readinessLevel !== "Strong").length +
      data.recommendations.filter(
        (rec) => rec.category === "compliance" && rec.status !== "Resolved"
      ).length,
    activeVendors: data.vendors.length,
    highRiskVendors: data.vendors.filter((vendor) =>
      ["High", "Critical"].includes(vendor.riskRating)
    ).length,
    cyberPassRate,
    openRecommendations: data.recommendations.filter((rec) => rec.status !== "Resolved").length,
    criticalRecommendations: data.recommendations.filter((rec) => rec.priority === "Critical")
      .length,
    riskTrend: riskScores.length
      ? [{ month: "Now", score: overallRiskScore }]
      : [],
    riskByCategory: [
      { category: "Data Risk", score: average(systems.map((s) => s.riskScore.dataRisk)), weight: 20 },
      {
        category: "Governance",
        score: average(systems.map((s) => s.riskScore.governanceRisk)),
        weight: 20,
      },
      { category: "Cyber Risk", score: average(systems.map((s) => s.riskScore.cyberRisk)), weight: 20 },
      { category: "Vendor Risk", score: average(systems.map((s) => s.riskScore.vendorRisk)), weight: 15 },
      {
        category: "Compliance",
        score: average(systems.map((s) => s.riskScore.complianceRisk)),
        weight: 15,
      },
      {
        category: "Operational",
        score: average(systems.map((s) => s.riskScore.operationalRisk)),
        weight: 10,
      },
    ],
  };
}

function normalizeData(raw: WorkspaceData): WorkspaceData {
  return {
    ...emptyWorkspace,
    ...raw,
    company: { ...emptyCompany, ...raw.company },
    systems: raw.systems ?? [],
    vendors: raw.vendors ?? [],
    recommendations: raw.recommendations ?? [],
    cyberChecks: raw.cyberChecks ?? [],
    frameworkMappings: raw.frameworkMappings ?? [],
    auditLogs: raw.auditLogs ?? [],
    assessments: raw.assessments ?? [],
    reports: raw.reports ?? [],
  };
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(() => {
    if (typeof window === "undefined") return emptyWorkspace;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return emptyWorkspace;
    try {
      return normalizeData(JSON.parse(stored) as WorkspaceData);
    } catch {
      return emptyWorkspace;
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data]);

  const updateCompany = useCallback((company: Company) => {
    setData((current) => ({
      ...current,
      company,
      auditLogs: [
        audit("Updated company profile", "updated", company.name || "Company profile", "setting"),
        ...current.auditLogs,
      ],
    }));
  }, []);

  const addSystem = useCallback((system: NewSystemInput) => {
    const newSystem: AISystem = {
      ...system,
      id: id("sys"),
      lastAssessmentDate: "Not assessed",
      riskScore: emptyRiskScore(),
      riskClassification: "Low",
    };
    setData((current) => ({
      ...current,
      systems: [newSystem, ...current.systems],
      auditLogs: [
        audit("Created AI system", "created", newSystem.name, "system", newSystem.description),
        ...current.auditLogs,
      ],
    }));
  }, []);

  const updateSystemRisk = useCallback((systemId: string, riskScore: RiskScore) => {
    setData((current) => {
      const system = current.systems.find((item) => item.id === systemId);
      return {
        ...current,
        systems: current.systems.map((item) =>
          item.id === systemId
            ? {
                ...item,
                riskScore,
                riskClassification: riskScore.level,
                lastAssessmentDate: today(),
              }
            : item
        ),
        auditLogs: system
          ? [
              audit(
                "Updated risk score",
                "updated",
                system.name,
                "system",
                `New score: ${riskScore.overall}/100 (${riskScore.level})`
              ),
              ...current.auditLogs,
            ]
          : current.auditLogs,
      };
    });
  }, []);

  const addVendor = useCallback((vendor: NewVendorInput) => {
    const newVendor: Vendor = {
      ...vendor,
      id: id("vendor"),
      riskRating: riskLevel(vendor.riskScore),
      lastReviewDate: today(),
    };
    setData((current) => ({
      ...current,
      vendors: [newVendor, ...current.vendors],
      auditLogs: [
        audit("Created vendor", "created", newVendor.name, "vendor", newVendor.serviceType),
        ...current.auditLogs,
      ],
    }));
  }, []);

  const addRecommendation = useCallback((recommendation: NewRecommendationInput) => {
    const newRecommendation: Recommendation = {
      ...recommendation,
      id: id("rec"),
    };
    setData((current) => ({
      ...current,
      recommendations: [newRecommendation, ...current.recommendations],
      auditLogs: [
        audit(
          "Created recommendation",
          "created",
          newRecommendation.title,
          "recommendation",
          newRecommendation.description
        ),
        ...current.auditLogs,
      ],
    }));
  }, []);

  const addCyberCheck = useCallback((check: NewCyberCheckInput) => {
    const newCheck: CyberCheck = { ...check, id: id("cyber"), lastChecked: today() };
    setData((current) => ({
      ...current,
      cyberChecks: [newCheck, ...current.cyberChecks],
      auditLogs: [
        audit("Added cyber check", "created", newCheck.name, "setting", newCheck.details),
        ...current.auditLogs,
      ],
    }));
  }, []);

  const saveAssessment = useCallback(
    (
      systemId: string,
      factors: RiskFactor[],
      riskScore: RiskScore,
      recommendations: string[],
      notes = ""
    ) => {
      setData((current) => {
        const system = current.systems.find((item) => item.id === systemId);
        if (!system) return current;

        const assessment: RiskAssessment = {
          id: id("assessment"),
          systemId,
          systemName: system.name,
          assessedBy: current.company.contactPerson || "Workspace User",
          assessedAt: today(),
          factors,
          overallScore: riskScore.overall,
          riskLevel: riskScore.level,
          recommendations,
          notes,
        };

        return {
          ...current,
          systems: current.systems.map((item) =>
            item.id === systemId
              ? {
                  ...item,
                  riskScore,
                  riskClassification: riskScore.level,
                  lastAssessmentDate: today(),
                }
              : item
          ),
          assessments: [assessment, ...current.assessments],
          auditLogs: [
            audit(
              "Generated risk assessment",
              "generated",
              system.name,
              "assessment",
              `Score: ${riskScore.overall}/100 (${riskScore.level})`
            ),
            ...current.auditLogs,
          ],
        };
      });
    },
    []
  );

  const generateReport = useCallback(() => {
    const metrics = buildMetrics(data);
    const report: Report = {
      id: id("report"),
      title: `${data.company.name || "Workspace"} Risk Summary`,
      generatedAt: new Date().toISOString(),
      generatedBy: data.company.contactPerson || "Workspace User",
      type: "Executive Summary",
      period: today(),
      overallRiskScore: metrics.overallRiskScore,
      riskLevel: metrics.riskLevel,
      keyFindings: data.recommendations.slice(0, 5).map((rec) => rec.title),
      systemsCount: data.systems.length,
      vendorsCount: data.vendors.length,
      openRecommendations: metrics.openRecommendations,
    };
    setData((current) => ({
      ...current,
      reports: [report, ...current.reports],
      auditLogs: [
        audit("Generated executive report", "generated", report.title, "report"),
        ...current.auditLogs,
      ],
    }));
    return report;
  }, [data]);

  const resetWorkspace = useCallback(() => {
    setData(emptyWorkspace);
  }, []);

  const metrics = useMemo(() => buildMetrics(data), [data]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      data,
      metrics,
      hydrated: true,
      updateCompany,
      addSystem,
      updateSystemRisk,
      addVendor,
      addRecommendation,
      addCyberCheck,
      saveAssessment,
      generateReport,
      resetWorkspace,
    }),
    [
      data,
      metrics,
      updateCompany,
      addSystem,
      updateSystemRisk,
      addVendor,
      addRecommendation,
      addCyberCheck,
      saveAssessment,
      generateReport,
      resetWorkspace,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return context;
}
