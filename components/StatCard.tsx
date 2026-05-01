interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
  negative?: boolean;
  accent?: boolean;
}

export default function StatCard({ label, value, sub, positive, negative, accent }: StatCardProps) {
  const borderColor = positive
    ? "var(--green)"
    : negative
    ? "var(--red)"
    : accent
    ? "var(--accent)"
    : "var(--border)";

  return (
    <div
      style={{
        background: "var(--surface)",
        border: `1px solid var(--border)`,
        borderTop: `2px solid ${borderColor}`,
        borderRadius: "14px",
        padding: "18px 20px",
      }}
    >
      <div style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "500", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </div>
      <div style={{ fontSize: "22px", fontWeight: "700", color: "var(--text)", lineHeight: 1 }}>
        {value}
      </div>
      {sub && (
        <div
          style={{
            marginTop: "6px",
            fontSize: "12.5px",
            fontWeight: "500",
            color: positive ? "var(--green)" : negative ? "var(--red)" : "var(--text-dim)",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}
