"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

const DEFAULT_SYMBOLS = [
  "NSE:RELIANCE", "NSE:TCS", "NSE:HDFCBANK", "NSE:INFY", "NSE:ICICIBANK",
  "NSE:SBIN", "NSE:WIPRO", "NSE:AXISBANK", "NSE:KOTAKBANK", "NSE:BHARTIARTL",
];

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

interface QuoteData {
  instrument_token: number;
  last_price: number;
  net_change: number;
  ohlc: { open: number; high: number; low: number; close: number };
  volume: number;
  buy_quantity: number;
  sell_quantity: number;
}

export default function WatchlistPage() {
  const [symbols, setSymbols] = useState<string[]>(DEFAULT_SYMBOLS);
  const [quotes, setQuotes] = useState<Record<string, QuoteData>>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    if (symbols.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/kite?endpoint=quote&instruments=${symbols.join(",")}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setQuotes(json.data ?? {});
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch quotes");
    } finally {
      setLoading(false);
    }
  }, [symbols]);

  useEffect(() => {
    fetchQuotes();
    const id = setInterval(fetchQuotes, 10000);
    return () => clearInterval(id);
  }, [fetchQuotes]);

  const addSymbol = () => {
    const s = input.trim().toUpperCase();
    if (!s) return;
    const formatted = s.includes(":") ? s : `NSE:${s}`;
    if (!symbols.includes(formatted)) setSymbols((prev) => [...prev, formatted]);
    setInput("");
  };

  const removeSymbol = (sym: string) => setSymbols((prev) => prev.filter((s) => s !== sym));

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>Watchlist</h1>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            Live quotes · auto-refreshes every 10s
            {lastUpdated && ` · updated ${lastUpdated.toLocaleTimeString("en-IN")}`}
          </p>
        </div>
        <button
          onClick={fetchQuotes}
          disabled={loading}
          style={{
            display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px",
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px",
            color: "var(--text-dim)", fontSize: "13px", cursor: "pointer",
          }}
        >
          <RefreshCw size={13} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
          Refresh
        </button>
      </div>

      {/* Add Symbol */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSymbol()}
          placeholder="Add symbol (e.g. NIFTY 50 or NSE:LTIM)"
          style={{
            flex: 1, padding: "10px 14px", background: "var(--surface)",
            border: "1px solid var(--border)", borderRadius: "10px", color: "var(--text)",
            fontSize: "13.5px", outline: "none",
          }}
        />
        <button
          onClick={addSymbol}
          style={{
            display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px",
            background: "var(--accent)", border: "none", borderRadius: "10px",
            color: "#fff", fontSize: "13.5px", fontWeight: "600", cursor: "pointer",
          }}
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {error && (
        <div style={{ background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "var(--red)" }}>
          {error}
        </div>
      )}

      {/* Quotes Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "14px" }}>
        {symbols.map((sym) => {
          const q = quotes[sym];
          const changePct = q ? ((q.last_price - q.ohlc.close) / q.ohlc.close) * 100 : 0;
          const changeAmt = q ? q.last_price - q.ohlc.close : 0;
          const up = changePct >= 0;
          const name = sym.split(":")[1];

          return (
            <div
              key={sym}
              style={{
                background: "var(--surface)", border: "1px solid var(--border)",
                borderLeft: q ? `3px solid ${up ? "var(--green)" : "var(--red)"}` : "3px solid var(--border)",
                borderRadius: "12px", padding: "16px 18px", position: "relative",
              }}
            >
              <button
                onClick={() => removeSymbol(sym)}
                style={{ position: "absolute", top: "12px", right: "12px", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: "2px" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--red)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-muted)")}
              >
                <Trash2 size={12} />
              </button>
              <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text)", marginBottom: "4px" }}>{name}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "12px" }}>{sym.split(":")[0]}</div>
              {q ? (
                <>
                  <div style={{ fontSize: "22px", fontWeight: "700", color: "var(--text)", marginBottom: "4px" }}>
                    ₹{fmt(q.last_price)}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {up ? <TrendingUp size={13} style={{ color: "var(--green)" }} /> : <TrendingDown size={13} style={{ color: "var(--red)" }} />}
                    <span style={{ fontSize: "13px", fontWeight: "600", color: up ? "var(--green)" : "var(--red)" }}>
                      {up ? "+" : ""}{changePct.toFixed(2)}% ({up ? "+" : "-"}₹{fmt(Math.abs(changeAmt))})
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginTop: "12px" }}>
                    {[
                      { label: "Open", value: `₹${fmt(q.ohlc.open)}` },
                      { label: "High", value: `₹${fmt(q.ohlc.high)}` },
                      { label: "Low", value: `₹${fmt(q.ohlc.low)}` },
                      { label: "Vol", value: fmt(q.volume) },
                    ].map((s) => (
                      <div key={s.label}>
                        <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>{s.label}</div>
                        <div style={{ fontSize: "12px", color: "var(--text-dim)", fontWeight: "500" }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: "13px", color: "var(--text-muted)", padding: "8px 0" }}>
                  {loading ? "Loading..." : "No data"}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
