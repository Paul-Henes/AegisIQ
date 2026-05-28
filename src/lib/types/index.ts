export type RiskLevel = "Low" | "Medium" | "High" | "Critical";

export type AISystemType =
  | "Generative AI"
  | "Predictive Model"
  | "Classification"
  | "NLP / Text"
  | "Computer Vision"
  | "Recommendation System"
  | "Decision Support"
  | "Process Automation";

export type DeploymentStatus =
  | "Production"
  | "Staging"
  | "Development"
  | "Deprecated"
  | "Pilot";

export interface RiskScore {
  overall: number;
  level: RiskLevel;
  dataRisk: number;
  governanceRisk: number;
  cyberRisk: number;
  vendorRisk: number;
  complianceRisk: number;
  operationalRisk: number;
}

export interface RiskFactor {
  id: string;
  name: string;
  category: "data" | "governance" | "cyber" | "vendor" | "compliance" | "operational";
  score: number;
  maxScore: number;
  explanation: string;
  weight: number;
}

export interface AISystem {
  id: string;
  name: string;
  description: string;
  businessOwner: string;
  department: string;
  purpose: string;
  aiType: AISystemType;
  dataUsed: string[];
  externalProvider: string | null;
  criticality: "Low" | "Medium" | "High" | "Critical";
  deploymentStatus: DeploymentStatus;
  riskClassification: RiskLevel;
  lastAssessmentDate: string;
  riskScore: RiskScore;
  tags: string[];
}

export interface RiskAssessment {
  id: string;
  systemId: string;
  systemName: string;
  assessedBy: string;
  assessedAt: string;
  factors: RiskFactor[];
  overallScore: number;
  riskLevel: RiskLevel;
  recommendations: string[];
  notes: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  affectedSystemId: string | null;
  affectedVendorId: string | null;
  affectedSystemName: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  estimatedEffort: "Low" | "Medium" | "High";
  expectedRiskReduction: number;
  owner: string;
  status: "Open" | "In Progress" | "Resolved" | "Accepted Risk";
  dueDate: string;
  category: "governance" | "data" | "cyber" | "vendor" | "compliance" | "operational";
}

export interface Vendor {
  id: string;
  name: string;
  serviceType: string;
  dataProcessed: string[];
  aiInvolvement: "None" | "Low" | "Medium" | "High" | "Core";
  contractCriticality: "Low" | "Medium" | "High" | "Critical";
  securityPosture: "Poor" | "Basic" | "Adequate" | "Strong" | "Excellent";
  region: string;
  subprocessors: string[];
  complianceDocsAvailable: boolean;
  riskRating: RiskLevel;
  riskScore: number;
  lastReviewDate: string;
  certifications: string[];
  notes: string;
}

export interface CyberCheck {
  id: string;
  name: string;
  category: "email" | "web" | "access" | "monitoring" | "network";
  status: "Pass" | "Fail" | "Warning" | "Unknown";
  description: string;
  details: string;
  severity: RiskLevel;
  lastChecked: string;
  recommendation: string;
}

export interface FrameworkMapping {
  id: string;
  systemId: string;
  systemName: string;
  framework: "NIST AI RMF" | "EU AI Act" | "ISO 42001" | "GDPR" | "Internal Policy";
  control: string;
  controlId: string;
  readinessLevel: "Not Started" | "Partial" | "Adequate" | "Strong";
  gapIndicator: string;
  notes: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  actionType: "created" | "updated" | "deleted" | "generated" | "reviewed" | "exported";
  affectedObject: string;
  affectedObjectType: "system" | "assessment" | "vendor" | "recommendation" | "report" | "policy" | "setting";
  details: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: "1-10" | "11-50" | "51-200" | "201-500" | "500+";
  riskAppetite: "Conservative" | "Moderate" | "Aggressive";
  regulatoryExposure: string[];
  mainRegion: string;
  preferredFramework: string;
  contactPerson: string;
  contactEmail: string;
}

export interface Report {
  id: string;
  title: string;
  generatedAt: string;
  generatedBy: string;
  type: "Executive Summary" | "Technical" | "Compliance" | "Vendor";
  period: string;
  overallRiskScore: number;
  riskLevel: RiskLevel;
  keyFindings: string[];
  systemsCount: number;
  vendorsCount: number;
  openRecommendations: number;
}

export interface DashboardMetrics {
  overallRiskScore: number;
  riskLevel: RiskLevel;
  totalSystems: number;
  highRiskSystems: number;
  openComplianceGaps: number;
  activeVendors: number;
  highRiskVendors: number;
  cyberPassRate: number;
  openRecommendations: number;
  criticalRecommendations: number;
  riskTrend: { month: string; score: number }[];
  riskByCategory: { category: string; score: number; weight: number }[];
}
