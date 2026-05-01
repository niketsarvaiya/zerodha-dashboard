import { kiteApi } from "@/lib/kite";

export const revalidate = 30;

async function getPositions() {
  try {
    return { positions: await kiteApi.positions(), error: null };
  } catch (err) {
    return { positions: { net: [], day: [] }, error: err instanceof Error ? err.message : "Error" };
  }
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

function PositionTable({ title, data }: { title: string; data: Awaited<ReturnType<typeof kiteApi.positions>>["net"] }) {
  const open = data.filter((p) => p.quantity !== 0);
  const totalPnL = open.reduce((s, p) => s + p.pnl, 0);

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px", overflow: "hidden", marginBottom: "24px" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text)" }}>{title}</h3>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{open.length} open positions</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>Total P&L</div>
          <div style={{ fontSize: "16px", fontWeight: "700", color: totalPnL >= 0 ? "var(--green)" : "var(--red)" }}>
            {totalPnL >= 0 ? "+" : "-"}₹{fmt(Math.abs(totalPnL))}
          </div>
        </div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "var(--surface2)" }}>
            {["Symbol", "Product", "Qty", "Avg", "LTP", "Value", "P&L", "M2M"].map((h) => (
              <th key={h} style={{ padding: "10px 16px", fontSize: "11px", fontWeight: "600", color: "var(--text-muted)", textAlign: h === "Symbol" || h === "Product" ? "left" : "right", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {open.map((p) => {
            const pnlUp = p.pnl >= 0;
            return (
              <tr key={`${p.tradingsymbol}-${p.product}`} style={{ borderBottom: "1px solid var(--border)" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--surface2)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ fontSize: "13.5px", fontWeight: "600", color: "var(--text)" }}>{p.tradingsymbol}</div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{p.exchange}</div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ fontSize: "11.5px", background: "var(--surface3)", color: "var(--text-dim)", padding: "2px 8px", borderRadius: "20px" }}>
                    {p.product}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: p.quantity > 0 ? "var(--green)" : "var(--red)", fontWeight: "600" }}>
                  {p.quantity > 0 ? "+" : ""}{p.quantity}
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text-dim)" }}>₹{fmt(p.average_price)}</td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: "var(--text)" }}>₹{fmt(p.last_price)}</td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>₹{fmt(p.value)}</td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: pnlUp ? "var(--green)" : "var(--red)" }}>
                  {pnlUp ? "+" : "-"}₹{fmt(Math.abs(p.pnl))}
                </td>
                <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: p.m2m >= 0 ? "var(--green)" : "var(--red)" }}>
                  {p.m2m >= 0 ? "+" : "-"}₹{fmt(Math.abs(p.m2m))}
                </td>
              </tr>
            );
          })}
          {open.length === 0 && (
            <tr><td colSpan={8} style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>No open positions</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function PositionsPage() {
  const { positions, error } = await getPositions();
  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>Positions</h1>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>Intraday & F&O positions</p>
      </div>
      {error && (
        <div style={{ background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "var(--red)" }}>
          {error}
        </div>
      )}
      <PositionTable title="Net Positions" data={positions.net} />
      <PositionTable title="Day Positions" data={positions.day} />
    </div>
  );
}
