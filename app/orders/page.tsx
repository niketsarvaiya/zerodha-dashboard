import { kiteApi } from "@/lib/kite";

export const revalidate = 30;

async function getOrders() {
  try {
    return { orders: await kiteApi.orders(), error: null };
  } catch (err) {
    return { orders: [], error: err instanceof Error ? err.message : "Error" };
  }
}

const STATUS_COLORS: Record<string, string> = {
  COMPLETE: "var(--green)",
  REJECTED: "var(--red)",
  CANCELLED: "var(--text-muted)",
  OPEN: "var(--orange)",
  PENDING: "var(--orange)",
  TRIGGER_PENDING: "var(--orange)",
};

export default async function OrdersPage() {
  const { orders, error } = await getOrders();
  const sorted = [...orders].sort((a, b) => new Date(b.order_timestamp).getTime() - new Date(a.order_timestamp).getTime());

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text)" }}>Order Book</h1>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>Today&apos;s orders — {orders.length} total</p>
      </div>

      {error && (
        <div style={{ background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "var(--red)" }}>
          {error}
        </div>
      )}

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--surface2)" }}>
              {["Time", "Symbol", "Type", "Side", "Qty", "Price", "Avg Price", "Status"].map((h) => (
                <th key={h} style={{ padding: "11px 16px", fontSize: "11px", fontWeight: "600", color: "var(--text-muted)", textAlign: h === "Time" || h === "Symbol" ? "left" : "right", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((o) => {
              const isBuy = o.transaction_type === "BUY";
              const statusColor = STATUS_COLORS[o.status] ?? "var(--text-muted)";
              const time = new Date(o.order_timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
              return (
                <tr key={o.order_id} style={{ borderBottom: "1px solid var(--border)" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--surface2)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                  <td style={{ padding: "12px 16px", fontSize: "12.5px", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{time}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontSize: "13.5px", fontWeight: "600", color: "var(--text)" }}>{o.tradingsymbol}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{o.exchange} · {o.product}</div>
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    <span style={{ fontSize: "11.5px", background: "var(--surface3)", color: "var(--text-dim)", padding: "2px 8px", borderRadius: "20px" }}>
                      {o.order_type}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: isBuy ? "var(--green)" : "var(--red)" }}>
                    {o.transaction_type}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text)" }}>{o.quantity}</td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", color: "var(--text-dim)" }}>
                    {o.price > 0 ? `₹${o.price}` : "MKT"}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: "600", color: "var(--text)" }}>
                    {o.average_price > 0 ? `₹${o.average_price}` : "—"}
                  </td>
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: statusColor }}>{o.status}</span>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr><td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>No orders today</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
