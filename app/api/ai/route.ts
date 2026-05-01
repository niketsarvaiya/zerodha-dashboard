import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { holdings, positions, margins, question } = body;

    const systemPrompt = `You are an expert Indian stock market analyst and portfolio advisor.
You have deep knowledge of NSE/BSE listed companies, market trends, technical analysis, and fundamental analysis.
Analyse the user's portfolio data and provide clear, actionable insights.
Be concise, specific, and use Indian market context (₹, NSE/BSE references).
Format your response with clear sections using markdown.`;

    const portfolioContext = `
## Portfolio Data

### Available Margin
${margins ? `Net Equity: ₹${margins.equity?.net?.toLocaleString("en-IN") ?? "N/A"}
Available Cash: ₹${margins.equity?.available?.live_balance?.toLocaleString("en-IN") ?? "N/A"}` : "No margin data"}

### Holdings (${holdings?.length ?? 0} stocks)
${holdings?.map((h: Record<string, unknown>) =>
  `- **${h.tradingsymbol}** (${h.exchange}): ${h.quantity} qty @ avg ₹${Number(h.average_price).toFixed(2)} | LTP: ₹${Number(h.last_price).toFixed(2)} | P&L: ₹${Number(h.pnl).toFixed(2)} (${Number(h.day_change_percentage).toFixed(2)}% today)`
).join("\n") ?? "No holdings data"}

### Open Positions (${positions?.net?.length ?? 0} positions)
${positions?.net?.filter((p: Record<string, unknown>) => p.quantity !== 0).map((p: Record<string, unknown>) =>
  `- **${p.tradingsymbol}**: ${p.quantity} qty | P&L: ₹${Number(p.pnl).toFixed(2)}`
).join("\n") ?? "No open positions"}
`;

    const userMessage = question
      ? `${portfolioContext}\n\n**My Question:** ${question}`
      : `${portfolioContext}\n\nPlease provide a comprehensive portfolio analysis including:
1. Overall portfolio health assessment
2. Top performers and laggards
3. Concentration risk analysis
4. Today's key movers to watch
5. 2-3 specific actionable recommendations`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    return NextResponse.json({ analysis: text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
