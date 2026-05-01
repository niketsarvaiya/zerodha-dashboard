import { NextResponse } from "next/server";
import { kiteApi } from "@/lib/kite";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const endpoint = searchParams.get("endpoint");

  try {
    let data;
    switch (endpoint) {
      case "profile":
        data = await kiteApi.profile();
        break;
      case "margins":
        data = await kiteApi.margins();
        break;
      case "holdings":
        data = await kiteApi.holdings();
        break;
      case "positions":
        data = await kiteApi.positions();
        break;
      case "orders":
        data = await kiteApi.orders();
        break;
      case "quote": {
        const instruments = searchParams.get("instruments")?.split(",") ?? [];
        data = await kiteApi.quote(instruments);
        break;
      }
      case "ohlc": {
        const instruments = searchParams.get("instruments")?.split(",") ?? [];
        data = await kiteApi.ohlc(instruments);
        break;
      }
      default:
        return NextResponse.json({ error: "Unknown endpoint" }, { status: 400 });
    }
    return NextResponse.json({ data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    const isAuth = msg.includes("not set");
    return NextResponse.json({ error: msg }, { status: isAuth ? 401 : 500 });
  }
}
