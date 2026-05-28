import type { AISystem, Vendor, Recommendation } from "@/lib/types";

export interface AIAnalystMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AIAnalystContext {
  systems: AISystem[];
  vendors: Vendor[];
  recommendations: Recommendation[];
}

function detectIntent(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("oversight") || lower.includes("human") || lower.includes("review")) return "oversight";
  if (lower.includes("vendor") || lower.includes("depend") || lower.includes("supplier")) return "vendor";
  if (lower.includes("first") || lower.includes("priorit") || lower.includes("fix") || lower.includes("start")) return "priorities";
  if (lower.includes("plan") || lower.includes("90") || lower.includes("60") || lower.includes("30") || lower.includes("roadmap")) return "plan";
  return "default";
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function topSystems(systems: AISystem[]) {
  return systems
    .filter((system) => system.riskScore.overall > 0)
    .sort((a, b) => b.riskScore.overall - a.riskScore.overall)
    .slice(0, 3);
}

function topRecommendations(recommendations: Recommendation[]) {
  const priorityOrder = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  return [...recommendations]
    .filter((rec) => rec.status !== "Resolved")
    .sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
    .slice(0, 5);
}

function emptyPortfolioResponse() {
  return `**No workspace data yet**

Start by adding your company profile, at least one AI system, and a risk assessment. Once those are in place, I can use your real workspace data to identify priorities, vendor dependencies, and 30/60/90 day remediation plans.

**Recommended start**
1. Fill out Settings
2. Add an AI system
3. Run a Risk Assessment
4. Add remediation actions under Recommendations`;
}

function responseFor(intent: string, context: AIAnalystContext) {
  const systems = topSystems(context.systems);
  const vendors = [...context.vendors].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3);
  const recommendations = topRecommendations(context.recommendations);
  const overall = average(context.systems.map((system) => system.riskScore.overall));

  if (context.systems.length === 0 && context.vendors.length === 0 && context.recommendations.length === 0) {
    return emptyPortfolioResponse();
  }

  if (intent === "vendor") {
    return `**Vendor Dependency Analysis**

${vendors.length ? vendors.map((vendor, index) => `${index + 1}. **${vendor.name}** (${vendor.riskRating}, ${vendor.riskScore}/100) — ${vendor.serviceType}. ${vendor.notes || "Review contract, subprocessors, and data exposure."}`).join("\n") : "No vendors have been added yet."}

**Next step**
For High/Critical vendors, review DPA coverage, subprocessor transparency, audit rights, data exposure, and exit planning.`;
  }

  if (intent === "oversight") {
    const oversightSystems = context.systems.filter((system) =>
      ["High", "Critical"].includes(system.riskClassification)
    );
    return `**Human Oversight Focus**

${oversightSystems.length ? oversightSystems.map((system) => `- **${system.name}** (${system.riskClassification}, ${system.riskScore.overall}/100): Owner ${system.businessOwner || "not assigned"}`).join("\n") : "No High/Critical systems have been assessed yet."}

**Recommendation**
Define review gates, override rights, and clear accountability for each system with Medium or higher risk.`;
  }

  if (intent === "priorities" || intent === "plan") {
    return `**Prioritized roadmap based on your data**

**0-30 days**
${recommendations.slice(0, 2).map((rec) => `- ${rec.title} (${rec.priority})`).join("\n") || "- Add your first Critical/High recommendation"}

**31-60 days**
- Complete vendor and cyber checks for all production systems
- Document governance and compliance gaps in Framework Mapping

**61-90 days**
- Review progress, close open remediation actions, and generate an executive report
- Update assessments after material system changes`;
  }

  return `**Portfolio Overview**

- AI systems: **${context.systems.length}**
- Vendors: **${context.vendors.length}**
- Open recommendations: **${recommendations.length}**
- Current average risk score: **${overall}/100**

**Top risk systems**
${systems.length ? systems.map((system) => `- **${system.name}**: ${system.riskScore.overall}/100 (${system.riskClassification})`).join("\n") : "- No assessed systems yet"}

**Immediate priorities**
${recommendations.length ? recommendations.slice(0, 3).map((rec) => `- ${rec.title} (${rec.priority})`).join("\n") : "- Add recommendations manually or derive them from assessments"}`;
}

export async function queryAIAnalyst(
  message: string,
  context: AIAnalystContext
): Promise<string> {
  // Simulate API latency
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 600));

  const intent = detectIntent(message);
  return responseFor(intent, context);
}
