import { NextResponse } from "next/server";

const COINS = [
  { id: "bitcoin", symbol: "BTC/USD" },
  { id: "ethereum", symbol: "ETH/USD" },
  { id: "ripple", symbol: "XRP/USD" },
  { id: "solana", symbol: "SOL/USD" },
  { id: "cardano", symbol: "ADA/USD" },
  { id: "binancecoin", symbol: "BNB/USD" },
  { id: "dogecoin", symbol: "DOGE/USD" },
  { id: "avalanche-2", symbol: "AVAX/USD" },
];

export async function GET() {
  try {
    const ids = COINS.map((c) => c.id).join(",");
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;

    const res = await fetch(url, {
      headers: { "Accept": "application/json" },
      next: { revalidate: 60 },
    });

    if (!res.ok) throw new Error("CoinGecko fetch failed");

    const json = await res.json();

    const pairs = COINS.map((c) => {
      const data = json[c.id];
      const price = Number(data?.usd) || 0;
      const change = Number(data?.usd_24h_change) || 0;
      const up = change >= 0;
      return {
        symbol: c.symbol,
        id: c.id,
        price,
        change: `${up ? "+" : ""}${change.toFixed(2)}%`,
        up,
      };
    });

    return NextResponse.json({ pairs });
  } catch {
    return NextResponse.json({ pairs: [] }, { status: 500 });
  }
}
