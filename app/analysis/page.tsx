"use client";

import { useState } from "react";
import { Sparkles, Send, RefreshCw } from "lucide-react";

const QUICK_PROMPTS = [
  "Analyse my overall portfolio health",
  "Which holdings should I consider exiting?",
  "What's my sector concentration risk?",
  "Suggest stocks to add based on my current portfolio",
  "Which positions are at risk today?",
  "What's the best move with my available cash?",
];

export default function AnalysisPage() {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async (q?: string) => {
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const [holdingsRes, positionsRes, marginsRes] = await Promise.all([
        fetch("/api/kite?endpoint=holdings"),
        fetch("/api/kite?endpoint=positions"),
        fetch("/api/kite?endpoint=margins"),
      ]);
      const [holdingsData, positionsData, marginsData] = await Promise.all([
        holdingsRes.json(),
        positionsRes.json(),
        marginsRes.json(),
      ]);

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holdings: holdingsData.data ?? [],
          positions: positionsData.data ?? { net: [], day: [] },
          margins: marginsData.data ?? null,
          question: q ?? question,
        }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setAnalysis(json.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  function renderMarkdown(text: string) {
    return text
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/^\* (.+)$/gm, '<li>$1</li>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[hul]|<\/[hul])(.+)$/gm, (m) => m.startsWith('<') ? m : `<p>${m}</p>`);
  }

  return (
    <div style={{ padding: "28px 32px", maxWidth: "900px" }}>
      <div style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "var(--accent-dim)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles size={16} style={{ color: "var(--accent)" }} />
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>AI Analysis</h1>
        </div>
        <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          Claude analyses your live Zerodha portfolio and gives actionable insights
        </p>
      </div>

      {/* Quick Prompts */}
      <div style={{ marginBottom: "20px" }}>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
          Quick Analysis
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => { setQuestion(p); runAnalysis(p); }}
              disabled={loading}
              style={{
                padding: "7px 14px", background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: "20px", color: "var(--text-dim)", fontSize: "12.5px", cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--accent)";
                (e.currentTarget as HTMLElement).style.color = "var(--accent)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLElement).style.color = "var(--text-dim)";
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Question */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && runAnalysis()}
          placeholder="Ask anything about your portfolio..."
          style={{
            flex: 1, padding: "12px 16px", background: "var(--surface)",
            border: "1px solid var(--border)", borderRadius: "12px", color: "var(--text)",
            fontSize: "14px", outline: "none",
          }}
        />
        <button
          onClick={() => runAnalysis()}
          disabled={loading}
          style={{
            display: "flex", alignItems: "center", gap: "7px", padding: "12px 20px",
            background: loading ? "var(--surface3)" : "var(--accent)",
            border: "none", borderRadius: "12px", color: "#fff",
            fontSize: "14px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer",
            transition: "all 0.15s",
          }}
        >
          {loading ? <RefreshCw size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={14} />}
          {loading ? "Analysing..." : "Analyse"}
        </button>
      </div>

      {error && (
        <div style={{ background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "12px", padding: "14px 18px", marginBottom: "20px", fontSize: "13px", color: "var(--red)" }}>
          {error}
        </div>
      )}

      {/* Analysis Output */}
      {analysis && (
        <div
          style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderTop: "2px solid var(--accent)", borderRadius: "14px", padding: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <Sparkles size={14} style={{ color: "var(--accent)" }} />
            <span style={{ fontSize: "12px", fontWeight: "600", color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Claude&apos;s Analysis
            </span>
          </div>
          <div
            className="prose-dark"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis) }}
          />
        </div>
      )}

      {!analysis && !loading && !error && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          <Sparkles size={40} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
          <p style={{ fontSize: "15px", fontWeight: "500" }}>Click a quick prompt or ask your own question</p>
          <p style={{ fontSize: "13px", marginTop: "6px", opacity: 0.7 }}>Claude will analyse your live portfolio data</p>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
