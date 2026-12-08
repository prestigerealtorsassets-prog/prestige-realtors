import { NextResponse } from "next/server";

const STOCKS = [
  { symbol: "AAPL", company: "Apple Inc." },
  { symbol: "MSFT", company: "Microsoft" },
  { symbol: "GOOGL", company: "Alphabet" },
  { symbol: "AMZN", company: "Amazon" },
  { symbol: "TSLA", company: "Tesla" },
  { symbol: "META", company: "Meta" },
  { symbol: "NVDA", company: "NVIDIA" },
  { symbol: "JPM", company: "JPMorgan" },
];

async function fetchQuote(symbol: string): Promise<{ price: number; prevClose: number } | null> {
  try {
    const res = await fetch(
      `https://query2.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=2d`,
      {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        next: { revalidate: 300 },
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta) return null;
    return {
      price: Number(meta.regularMarketPrice) || 0,
      prevClose: Number(meta.chartPreviousClose) || 0,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    const results = await Promise.all(STOCKS.map((s) => fetchQuote(s.symbol)));

    const stocks = STOCKS.map((s, i) => {
      const q = results[i];
      const price = q?.price || 0;
      const prevClose = q?.prevClose || price;
      const change = price - prevClose;
      const pct = prevClose ? (change / prevClose) * 100 : 0;
      const up = change >= 0;
      return {
        symbol: s.symbol,
        company: s.company,
        price: `$${price.toFixed(2)}`,
        change: `${up ? "+" : ""}$${Math.abs(change).toFixed(2)}`,
        pct: `${up ? "+" : ""}${pct.toFixed(2)}%`,
        up,
      };
    });

    return NextResponse.json({ stocks });
  } catch {
    return NextResponse.json({ stocks: [] }, { status: 500 });
  }
}
