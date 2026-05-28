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

const CANNED_RESPONSES: Record<string, string> = {
  default: `Based on your current AI portfolio assessment, here are the key observations:

**Portfolio Overview**
Your organization operates 5 AI systems with an overall risk score of 58/100 (High). The critical concern is the Recruitment Screening Assistant, which carries the highest risk score at 82/100.

**Immediate Priorities**
1. The Recruitment Screening Assistant requires urgent governance controls — it operates without mandatory human oversight and no bias testing has been completed.
2. Two admin accounts lack MFA — this is a quick win that should be resolved within 30 days.
3. Vulnerable Node.js and Log4j instances need patching immediately.

What would you like to explore in more detail?`,

  oversight: `**Human Oversight Assessment**

Systems requiring immediate oversight improvements:

• **Recruitment Screening Assistant (Critical)** — AI makes candidate shortlisting decisions with no mandatory human review gate. This creates both operational and legal risk, particularly under EU AI Act Article 9 requirements for high-risk systems.

• **Customer Support Chatbot (High)** — Escalation thresholds to human agents are not formally defined. Recommend documenting specific conditions that trigger mandatory handoff.

**Recommended Actions**
- Define a formal human-in-the-loop policy for all High/Critical systems
- Establish override mechanisms so human reviewers can countermand AI decisions
- Document accountability assignments for each AI system's outputs`,

  vendor: `**Vendor Dependency Analysis**

Your highest-dependency vendors carrying the most risk:

1. **OpenAI** (Risk Score: 72) — Core dependency for your customer-facing chatbot. Processes customer PII. While a DPA is in place, subprocessor changes should be monitored quarterly. Single-vendor dependency for a critical production system.

2. **Workday AI** (Risk Score: 68) — Powers your Recruitment Screening Assistant. AI features carry High-Risk classification signals under EU AI Act. No bias audit completed.

3. **Salesforce** (Risk Score: 38) — Adequate security posture. Einstein AI features require governance review.

**Recommended Mitigation**
- Develop a contingency plan for OpenAI service disruption
- Negotiate audit rights with AI vendors handling personal data
- Review all AI vendor contracts for model change notification clauses`,

  priorities: `**30-Day Risk Reduction Roadmap**

Based on effort vs. impact analysis:

**Week 1 — Quick Wins (Low effort, High impact)**
- Enforce MFA for all 32 admin accounts
- Add AI disclosure notice to Customer Support Chatbot
- Upgrade DMARC policy from 'none' to 'quarantine'

**Week 2 — Technical Fixes**
- Patch Node.js 16 to v20 LTS on affected services
- Update Log4j to latest version on monitoring stack

**Week 3-4 — Process Work**
- Initiate bias audit procurement for Recruitment AI
- Define human oversight escalation thresholds for chatbot
- Document PII data flow for Customer Support Chatbot → OpenAI

**30-Day Expected Outcome**
Implementing these items should reduce your overall risk score from 58 to approximately 44-48 (Medium), eliminating the most acute cyber and governance gaps.`,

  plan: `**30/60/90 Day Risk Reduction Plan**

**Days 1–30: Address Critical & Cyber Gaps**
- Patch EOL software (Node.js 16, Log4j 2.14)
- Enforce MFA for admin accounts
- Add AI transparency disclosure to chatbot
- Upgrade DMARC to quarantine policy

**Days 31–60: Governance & Vendor Controls**
- Complete bias audit procurement for Recruitment AI
- Define and document human oversight protocols for all High/Critical systems
- Conduct formal EU AI Act gap assessment for Recruitment Screening Assistant
- Document data flows for all external AI vendor integrations

**Days 61–90: Compliance & Maturity**
- Implement AI incident response playbook
- Extend log retention to 90+ days
- Implement Content-Security-Policy headers
- Complete first formal AI management system review

**Expected Risk Score Trajectory**
- Day 30: ~48 (Medium)
- Day 60: ~40 (Medium)
- Day 90: ~32 (Medium, trending to Low)`,
};

function detectIntent(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("oversight") || lower.includes("human") || lower.includes("review")) return "oversight";
  if (lower.includes("vendor") || lower.includes("depend") || lower.includes("supplier")) return "vendor";
  if (lower.includes("first") || lower.includes("priorit") || lower.includes("fix") || lower.includes("start")) return "priorities";
  if (lower.includes("plan") || lower.includes("90") || lower.includes("60") || lower.includes("30") || lower.includes("roadmap")) return "plan";
  return "default";
}

export async function queryAIAnalyst(
  message: string,
  context: AIAnalystContext
): Promise<string> {
  void context;
  // Simulate API latency
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 600));

  const intent = detectIntent(message);
  return CANNED_RESPONSES[intent] ?? CANNED_RESPONSES.default;
}
