import { kiteApi } from "@/lib/kite";

export const revalidate = 60;

async function getHoldings() {
  try {
    return { holdings: await kiteApi.holdings(), error: null };
  } catch (err) {
    return { holdings: [], error: err instanceof Error ? err.message : "Error" };
  }
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

export default async function HoldingsPage() {
  const { holdings, error } = await getHoldings();

  const totalInvested = holdings.reduce((s, h) => s + h.average_price * h.quantity, 0);
  const totalCurrent = holdings.reduce((s, h) => s + h.last_price * h.quantity, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPct = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>Holdings</h1>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
          Long-term equity positions
        </p>
      </div>

      {/* Summary Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
        {[
          { label: "Invested", value: `₹${fmt(totalInvested)}` },
          { label: "Current", value: `₹${fmt(totalCurrent)}` },
          {
            label: "Total P&L",
            value: `${totalPnL >= 0 ? "+" : "-"}₹${fmt(Math.abs(totalPnL))} (${totalPnLPct >= 0 ? "+" : ""}${totalPnLPct.toFixed(2)}%)`,
            color: totalPnL >= 0 ? "var(--green)" : "var(--red)",
          },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "12px",
              padding: "16px 20px",
            }}
          >
            <div style={{ fontSize: "11.5px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>
              {s.label}
            </div>
            <div style={{ fontSize: "20px", fontWeight: "700", color: s.color ?? "var(--text)" }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div style={{ background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "var(--red)" }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--surface2)" }}>
              {["Symbol", "Exchange", "Qty", "Avg Price", "LTP", "Close", "Current Value", "P&L", "Day Chg%"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "11px 16px",
                    fontSize: "11px",
                    fontWeight: "600",
                    color: "var(--text-muted)",
                    textAlign: h === "Symbol" || h === "Exchange" ? "left" : "right",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const curVal = h.last_price * h.quantity;
              const pnlUp = h.pnl >= 0;
              const dayUp = h.day_change_percentage >= 0;
              return (
                <tr
                  key={`${h.tradingsymbol}-${h.exchange}`}
                  style={{ borderBottom: "1px solid var(--border)", cursor: "default" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--surface2)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
                >
                  <td style={{ padding: "12px 16px", fontWeight: "600", fontSize: "13.5px", color: "var(--text)" }}>
                    {h.tradingsymbol}
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: "12px", color: "var(--text-muted)" }}>{h.exchange}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>{h.quantity}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text-dim)" }}>₹{fmt(h.average_price)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: "var(--text)" }}>₹{fmt(h.last_price)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text-muted)" }}>₹{fmt(h.close_price)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>₹{fmt(curVal)}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: pnlUp ? "var(--green)" : "var(--red)" }}>
                    {pnlUp ? "+" : "-"}₹{fmt(Math.abs(h.pnl))}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: dayUp ? "var(--green)" : "var(--red)" }}>
                    {dayUp ? "+" : ""}{h.day_change_percentage.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
            {holdings.length === 0 && (
              <tr>
                <td colSpan={9} style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
                  No holdings found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
