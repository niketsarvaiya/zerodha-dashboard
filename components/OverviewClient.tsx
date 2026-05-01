"use client";

import { useState } from "react";
import StatCard from "./StatCard";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { KiteHolding, KitePosition, KiteMargins, KiteProfile } from "@/lib/kite";
import { AlertCircle, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

interface Props {
  holdings: KiteHolding[];
  positions: { net: KitePosition[]; day: KitePosition[] };
  margins: KiteMargins | null;
  profile: KiteProfile | null;
  error: string | null;
}

const COLORS = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe", "#ede9fe"];

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

function fmtCur(n: number) {
  return "₹" + fmt(Math.abs(n));
}

export default function OverviewClient({ holdings, positions, margins, profile, error }: Props) {
  const [refreshing, setRefreshing] = useState(false);

  const totalInvested = holdings.reduce((s, h) => s + h.average_price * h.quantity, 0);
  const totalCurrent = holdings.reduce((s, h) => s + h.last_price * h.quantity, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPct = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  const dayPnL = holdings.reduce((s, h) => s + h.day_change * h.quantity, 0);

  const openPositions = positions.net.filter((p) => p.quantity !== 0);
  const positionsPnL = openPositions.reduce((s, p) => s + p.pnl, 0);

  const availableCash = margins?.equity?.available?.live_balance ?? 0;
  const netMargin = margins?.equity?.net ?? 0;

  const topHoldings = [...holdings]
    .sort((a, b) => b.last_price * b.quantity - a.last_price * a.quantity)
    .slice(0, 6);

  const pieData = topHoldings.map((h) => ({
    name: h.tradingsymbol,
    value: parseFloat((h.last_price * h.quantity).toFixed(2)),
  }));

  const topMovers = [...holdings]
    .sort((a, b) => Math.abs(b.day_change_percentage) - Math.abs(a.day_change_percentage))
    .slice(0, 5);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => window.location.reload(), 300);
  };

  return (
    <div style={{ padding: "28px 32px", maxWidth: "1400px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>
            {profile ? `Welcome back, ${profile.user_name.split(" ")[0]}` : "Portfolio Overview"}
          </h1>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <button
          onClick={refresh}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 14px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            color: "var(--text-dim)",
            fontSize: "13px",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          <RefreshCw size={13} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
          Refresh
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          style={{
            background: "var(--red-dim)",
            border: "1px solid var(--red)",
            borderRadius: "12px",
            padding: "14px 18px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
          }}
        >
          <AlertCircle size={18} style={{ color: "var(--red)", flexShrink: 0, marginTop: "1px" }} />
          <div>
            <p style={{ fontSize: "13.5px", fontWeight: "600", color: "var(--red)" }}>
              Could not connect to Zerodha
            </p>
            <p style={{ fontSize: "12.5px", color: "var(--text-dim)", marginTop: "3px" }}>
              {error}. Check your <code style={{ background: "var(--surface3)", padding: "1px 5px", borderRadius: "4px" }}>.env.local</code> file.
            </p>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
        <StatCard
          label="Portfolio Value"
          value={fmtCur(totalCurrent)}
          sub={`Invested: ${fmtCur(totalInvested)}`}
          accent
        />
        <StatCard
          label="Total P&L"
          value={`${totalPnL >= 0 ? "+" : ""}${fmtCur(totalPnL)}`}
          sub={`${totalPnLPct >= 0 ? "+" : ""}${totalPnLPct.toFixed(2)}% overall`}
          positive={totalPnL >= 0}
          negative={totalPnL < 0}
        />
        <StatCard
          label="Today's P&L"
          value={`${dayPnL >= 0 ? "+" : "-"}${fmtCur(dayPnL)}`}
          sub={`${openPositions.length} open positions: ${positionsPnL >= 0 ? "+" : ""}${fmtCur(positionsPnL)}`}
          positive={dayPnL >= 0}
          negative={dayPnL < 0}
        />
        <StatCard
          label="Available Cash"
          value={fmtCur(availableCash)}
          sub={`Net margin: ${fmtCur(netMargin)}`}
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px", marginBottom: "28px" }}>
        {/* Holdings Allocation */}
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>
            Holdings — Top 6 by Value
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  strokeWidth={2}
                  stroke="var(--surface)"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
              {pieData.map((item, i) => {
                const total = pieData.reduce((s, d) => s + d.value, 0);
                const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
                return (
                  <div key={item.name} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "10px", height: "10px", borderRadius: "3px", background: COLORS[i], flexShrink: 0 }} />
                    <span style={{ fontSize: "12.5px", color: "var(--text-dim)", flex: 1 }}>{item.name}</span>
                    <span style={{ fontSize: "12.5px", fontWeight: "600", color: "var(--text)" }}>{pct}%</span>
                    <span style={{ fontSize: "11.5px", color: "var(--text-muted)", width: "80px", textAlign: "right" }}>
                      {fmtCur(item.value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Today's Movers */}
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text)", marginBottom: "16px" }}>
            Today&apos;s Movers
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {topMovers.length === 0 ? (
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>No holdings data</p>
            ) : (
              topMovers.map((h) => {
                const up = h.day_change_percentage >= 0;
                return (
                  <div key={h.tradingsymbol} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text)" }}>
                        {h.tradingsymbol}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
                        ₹{fmt(h.last_price)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", color: up ? "var(--green)" : "var(--red)" }}>
                      {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      <span style={{ fontSize: "13px", fontWeight: "600" }}>
                        {up ? "+" : ""}{h.day_change_percentage.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Holdings Table Preview */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text)" }}>
            Holdings ({holdings.length})
          </h3>
          <a href="/holdings" style={{ fontSize: "12.5px", color: "var(--accent)", textDecoration: "none" }}>
            View all →
          </a>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--surface2)" }}>
              {["Symbol", "Qty", "Avg Price", "LTP", "Current Value", "P&L", "Day Change"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "10px 16px",
                    fontSize: "11.5px",
                    fontWeight: "600",
                    color: "var(--text-muted)",
                    textAlign: h === "Symbol" ? "left" : "right",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {holdings.slice(0, 8).map((h) => {
              const currentVal = h.last_price * h.quantity;
              const up = h.pnl >= 0;
              const dayUp = h.day_change_percentage >= 0;
              return (
                <tr
                  key={h.tradingsymbol}
                  style={{ borderBottom: "1px solid var(--border)", transition: "background 0.1s" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--surface2)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                >
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontSize: "13.5px", fontWeight: "600", color: "var(--text)" }}>{h.tradingsymbol}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{h.exchange}</div>
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>{h.quantity}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text-dim)" }}>₹{fmt(h.average_price)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: "var(--text)" }}>₹{fmt(h.last_price)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>₹{fmt(currentVal)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: up ? "var(--green)" : "var(--red)" }}>
                    {up ? "+" : ""}₹{fmt(Math.abs(h.pnl))}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: dayUp ? "var(--green)" : "var(--red)" }}>
                    {dayUp ? "+" : ""}{h.day_change_percentage.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
            {holdings.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
                  No holdings data — check your Kite credentials
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
