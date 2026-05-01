const BASE = "https://api.kite.trade";

function headers() {
  const apiKey = process.env.KITE_API_KEY;
  const accessToken = process.env.KITE_ACCESS_TOKEN;
  if (!apiKey || !accessToken) throw new Error("KITE_API_KEY or KITE_ACCESS_TOKEN not set");
  return {
    Authorization: `token ${apiKey}:${accessToken}`,
    "X-Kite-Version": "3",
    "Content-Type": "application/x-www-form-urlencoded",
  };
}

async function kite<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { headers: headers(), next: { revalidate: 30 } });
  if (!res.ok) throw new Error(`Kite API error ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.data as T;
}

export const kiteApi = {
  profile: () => kite<KiteProfile>("/user/profile"),
  margins: () => kite<KiteMargins>("/user/margins"),
  holdings: () => kite<KiteHolding[]>("/portfolio/holdings"),
  positions: () => kite<{ net: KitePosition[]; day: KitePosition[] }>("/portfolio/positions"),
  orders: () => kite<KiteOrder[]>("/orders"),
  quote: (instruments: string[]) =>
    kite<Record<string, KiteQuote>>("/quote", { i: instruments.join(",") }),
  ohlc: (instruments: string[]) =>
    kite<Record<string, KiteOHLC>>("/quote/ohlc", { i: instruments.join(",") }),
};

export interface KiteProfile {
  user_id: string;
  user_name: string;
  email: string;
  user_type: string;
  broker: string;
  exchanges: string[];
  products: string[];
  order_types: string[];
}

export interface KiteMargins {
  equity: {
    enabled: boolean;
    net: number;
    available: { adhoc_margin: number; cash: number; opening_balance: number; live_balance: number; collateral: number; intraday_payin: number };
    used: { debits: number; exposure: number; m2m_realised: number; m2m_unrealised: number; option_premium: number; payout: number; span: number; holding_sales: number; turnover: number };
  };
  commodity: {
    enabled: boolean;
    net: number;
  };
}

export interface KiteHolding {
  tradingsymbol: string;
  exchange: string;
  isin: string;
  product: string;
  price: number;
  quantity: number;
  used_quantity: number;
  t1_quantity: number;
  realised_quantity: number;
  authorised_quantity: number;
  opening_quantity: number;
  short_quantity: number;
  collateral_quantity: number;
  collateral_type: string;
  discrepancy: boolean;
  average_price: number;
  last_price: number;
  close_price: number;
  pnl: number;
  day_change: number;
  day_change_percentage: number;
}

export interface KitePosition {
  tradingsymbol: string;
  exchange: string;
  instrument_token: number;
  product: string;
  quantity: number;
  overnight_quantity: number;
  multiplier: number;
  average_price: number;
  close_price: number;
  last_price: number;
  value: number;
  pnl: number;
  m2m: number;
  unrealised: number;
  realised: number;
  buy_quantity: number;
  buy_price: number;
  buy_value: number;
  buy_m2m: number;
  sell_quantity: number;
  sell_price: number;
  sell_value: number;
  sell_m2m: number;
  day_buy_quantity: number;
  day_buy_price: number;
  day_buy_value: number;
  day_sell_quantity: number;
  day_sell_price: number;
  day_sell_value: number;
}

export interface KiteOrder {
  order_id: string;
  exchange_order_id: string;
  parent_order_id: string | null;
  status: string;
  status_message: string | null;
  status_message_raw: string | null;
  order_timestamp: string;
  exchange_update_timestamp: string;
  exchange_timestamp: string;
  variety: string;
  modified: boolean;
  exchange: string;
  tradingsymbol: string;
  instrument_token: number;
  order_type: string;
  transaction_type: string;
  validity: string;
  validity_ttl: number;
  product: string;
  quantity: number;
  disclosed_quantity: number;
  price: number;
  trigger_price: number;
  average_price: number;
  filled_quantity: number;
  pending_quantity: number;
  cancelled_quantity: number;
  market_protection: number;
  meta: Record<string, unknown>;
  tag: string | null;
  tags: string[] | null;
  guid: string;
}

export interface KiteQuote {
  instrument_token: number;
  timestamp: string;
  last_trade_time: string;
  last_price: number;
  last_quantity: number;
  buy_quantity: number;
  sell_quantity: number;
  volume: number;
  average_price: number;
  oi: number;
  oi_day_high: number;
  oi_day_low: number;
  net_change: number;
  lower_circuit_limit: number;
  upper_circuit_limit: number;
  ohlc: { open: number; high: number; low: number; close: number };
  depth: {
    buy: Array<{ quantity: number; price: number; orders: number }>;
    sell: Array<{ quantity: number; price: number; orders: number }>;
  };
}

export interface KiteOHLC {
  instrument_token: number;
  last_price: number;
  ohlc: { open: number; high: number; low: number; close: number };
}
