import { kiteApi } from "@/lib/kite";
import OverviewClient from "@/components/OverviewClient";

export const revalidate = 60;

async function getData() {
  try {
    const [holdings, positions, margins, profile] = await Promise.all([
      kiteApi.holdings(),
      kiteApi.positions(),
      kiteApi.margins(),
      kiteApi.profile(),
    ]);
    return { holdings, positions, margins, profile, error: null };
  } catch (err) {
    return {
      holdings: [],
      positions: { net: [], day: [] },
      margins: null,
      profile: null,
      error: err instanceof Error ? err.message : "Failed to fetch data",
    };
  }
}

export default async function Home() {
  const data = await getData();
  return <OverviewClient {...data} />;
}
