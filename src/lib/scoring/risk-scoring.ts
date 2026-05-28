import type { RiskLevel, RiskFactor, RiskScore } from "@/lib/types";

const CATEGORY_WEIGHTS = {
  data: 0.2,
  governance: 0.2,
  cyber: 0.2,
  vendor: 0.15,
  compliance: 0.15,
  operational: 0.1,
} as const;

export function scoreToLevel(score: number): RiskLevel {
  if (score < 25) return "Low";
  if (score < 50) return "Medium";
  if (score < 75) return "High";
  return "Critical";
}

export function levelToColor(level: RiskLevel): string {
  switch (level) {
    case "Low":
      return "text-emerald-600";
    case "Medium":
      return "text-amber-600";
    case "High":
      return "text-orange-600";
    case "Critical":
      return "text-red-600";
  }
}

export function levelToBgColor(level: RiskLevel): string {
  switch (level) {
    case "Low":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Medium":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "High":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "Critical":
      return "bg-red-50 text-red-700 border-red-200";
  }
}

export function levelToBarColor(level: RiskLevel): string {
  switch (level) {
    case "Low":
      return "bg-emerald-500";
    case "Medium":
      return "bg-amber-500";
    case "High":
      return "bg-orange-500";
    case "Critical":
      return "bg-red-500";
  }
}

export function calculateCategoryScore(factors: RiskFactor[], category: RiskFactor["category"]): number {
  const categoryFactors = factors.filter((f) => f.category === category);
  if (categoryFactors.length === 0) return 0;
  const avg = categoryFactors.reduce((sum, f) => sum + (f.score / f.maxScore) * 100, 0) / categoryFactors.length;
  return Math.round(avg);
}

export function calculateOverallScore(factors: RiskFactor[]): number {
  const categories = Object.keys(CATEGORY_WEIGHTS) as Array<keyof typeof CATEGORY_WEIGHTS>;
  let weightedSum = 0;
  let totalWeight = 0;

  for (const category of categories) {
    const categoryScore = calculateCategoryScore(factors, category);
    const weight = CATEGORY_WEIGHTS[category];
    weightedSum += categoryScore * weight;
    totalWeight += weight;
  }

  return Math.round(weightedSum / totalWeight);
}

export function buildRiskScore(factors: RiskFactor[]): RiskScore {
  const overall = calculateOverallScore(factors);
  return {
    overall,
    level: scoreToLevel(overall),
    dataRisk: calculateCategoryScore(factors, "data"),
    governanceRisk: calculateCategoryScore(factors, "governance"),
    cyberRisk: calculateCategoryScore(factors, "cyber"),
    vendorRisk: calculateCategoryScore(factors, "vendor"),
    complianceRisk: calculateCategoryScore(factors, "compliance"),
    operationalRisk: calculateCategoryScore(factors, "operational"),
  };
}

export function getRiskScoreLabel(score: number): string {
  if (score < 25) return "Low Risk";
  if (score < 50) return "Medium Risk";
  if (score < 75) return "High Risk";
  return "Critical Risk";
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "Critical":
      return "bg-red-50 text-red-700 border-red-200";
    case "High":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "Medium":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Low":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "Open":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "In Progress":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Resolved":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Accepted Risk":
      return "bg-purple-50 text-purple-700 border-purple-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}
