"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Send, Loader2, Sparkles } from "lucide-react";
import { queryAIAnalyst, type AIAnalystMessage } from "@/lib/ai/ai-analyst";
import { mockAISystems, mockVendors, mockRecommendations } from "@/lib/data/mock-data";
import ReactMarkdown from "react-markdown";

const QUICK_PROMPTS = [
  "What are our top risks?",
  "Which systems need human oversight?",
  "Which vendors have the highest dependency risk?",
  "What should we fix first?",
  "Generate a 30/60/90 day plan",
];

export function AIAnalystPanel() {
  const [messages, setMessages] = useState<AIAnalystMessage[]>([
    {
      role: "assistant",
      content:
        "Hello. I'm your AI Risk Analyst. I can summarise your portfolio's current risk posture, identify priority gaps, and help you plan remediation steps. What would you like to explore?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(text?: string) {
    const message = text ?? input.trim();
    if (!message || loading) return;

    const userMsg: AIAnalystMessage = {
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await queryAIAnalyst(message, {
        systems: mockAISystems,
        vendors: mockVendors,
        recommendations: mockRecommendations,
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-blue-100 shadow-sm shadow-blue-950/[0.04]">
      <CardHeader className="px-6 sm:px-7 pb-5 border-b border-blue-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-[18px] font-bold text-slate-900">AI Risk Analyst</CardTitle>
              <p className="text-[15px] text-slate-600 mt-1">Ask questions about your risk portfolio</p>
            </div>
          </div>
          <span className="text-[13px] bg-amber-50 text-amber-700 ring-1 ring-amber-200 px-3 py-1.5 rounded-lg font-semibold">
            Preview
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Messages */}
        <div className="min-h-80 max-h-[30rem] overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-[13px] font-bold ${
                  msg.role === "assistant" ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-700"
                }`}
              >
                {msg.role === "assistant" ? <Bot className="w-4 h-4" /> : "SB"}
              </div>
              <div
                className={`max-w-[86%] rounded-2xl px-5 py-4 text-[15px] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-sm"
                    : "bg-blue-50 text-slate-800 rounded-tl-sm border border-blue-100"
                }`}
              >
                {msg.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-strong:font-semibold prose-headings:text-slate-900">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                <span className="text-[15px] text-slate-600">Analysing portfolio…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        <div className="px-5 sm:px-6 pb-3 flex gap-2.5 flex-wrap">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => handleSend(p)}
              disabled={loading}
              className="text-[14px] px-4 py-2 rounded-full bg-white text-blue-700 hover:bg-blue-600 hover:text-white transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-blue-200 hover:border-blue-600 font-semibold"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-5 sm:px-6 pb-6">
          <div className="flex items-center gap-3 border border-blue-200 rounded-xl px-4 py-3.5 bg-white focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="Ask about risks, recommendations, or compliance gaps…"
              className="flex-1 text-[16px] bg-transparent outline-none text-slate-900 placeholder:text-slate-500"
              disabled={loading}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[13px] text-slate-500 mt-2.5 leading-relaxed">
            Responses are generated from your assessment data. Not legal or compliance advice.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
