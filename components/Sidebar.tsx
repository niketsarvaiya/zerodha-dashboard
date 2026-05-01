"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Activity,
  Eye,
  Sparkles,
  BookOpen,
  ExternalLink,
} from "lucide-react";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/holdings", label: "Holdings", icon: TrendingUp },
  { href: "/positions", label: "Positions", icon: Activity },
  { href: "/watchlist", label: "Watchlist", icon: Eye },
  { href: "/analysis", label: "AI Analysis", icon: Sparkles },
  { href: "/orders", label: "Orders", icon: BookOpen },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "220px",
        height: "100vh",
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        zIndex: 50,
        padding: "0",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "20px 20px 0",
          borderBottom: "1px solid var(--border)",
          paddingBottom: "16px",
          marginBottom: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: "700",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            Z
          </div>
          <div>
            <div style={{ fontWeight: "700", fontSize: "14px", color: "var(--text)", lineHeight: 1 }}>
              Kite Dashboard
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
              NIK DEV
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "4px 10px", overflowY: "auto" }}>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "9px 12px",
                borderRadius: "10px",
                marginBottom: "2px",
                textDecoration: "none",
                fontSize: "13.5px",
                fontWeight: active ? "600" : "500",
                color: active ? "var(--text)" : "var(--text-dim)",
                background: active ? "var(--surface3)" : "transparent",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.background = "var(--surface2)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text)";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-dim)";
                }
              }}
            >
              <Icon
                size={15}
                style={{ color: active ? "var(--accent)" : "inherit", flexShrink: 0 }}
              />
              {label}
              {label === "AI Analysis" && (
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: "10px",
                    background: "var(--accent-dim)",
                    color: "var(--accent)",
                    padding: "1px 6px",
                    borderRadius: "20px",
                    fontWeight: "600",
                  }}
                >
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "12px 10px", borderTop: "1px solid var(--border)" }}>
        <a
          href="https://kite.zerodha.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 12px",
            borderRadius: "8px",
            textDecoration: "none",
            fontSize: "12px",
            color: "var(--text-muted)",
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "var(--surface2)";
            (e.currentTarget as HTMLElement).style.color = "var(--text-dim)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
          }}
        >
          <ExternalLink size={12} />
          Open Kite
        </a>
      </div>
    </aside>
  );
}
