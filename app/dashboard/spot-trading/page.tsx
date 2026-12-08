"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronUp, ChevronDown, TrendingUp } from "lucide-react";
import Select from "@/components/ui/Select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";

const FALLBACK_PAIRS = [
  { symbol: "BTC/USD", price: 0, change: "0.00%", up: true },
  { symbol: "ETH/USD", price: 0, change: "0.00%", up: true },
  { symbol: "XRP/USD", price: 0, change: "0.00%", up: true },
  { symbol: "SOL/USD", price: 0, change: "0.00%", up: true },
  { symbol: "ADA/USD", price: 0, change: "0.00%", up: true },
  { symbol: "BNB/USD", price: 0, change: "0.00%", up: true },
  { symbol: "DOGE/USD", price: 0, change: "0.00%", up: true },
  { symbol: "AVAX/USD", price: 0, change: "0.00%", up: true },
];

type Pair = { symbol: string; price: number; change: string; up: boolean };

interface Trade {
  id: string;
  user_id: string;
  symbol: string;
  side: "buy" | "sell";
  amount: number;
  price: number;
  total: number;
  created_at: string;
}

export default function SpotTradingPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [pair, setPair] = useState("BTC/USD");
  const [amount, setAmount] = useState("");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [pairs, setPairs] = useState<Pair[]>(FALLBACK_PAIRS);
  const [pricesLoaded, setPricesLoaded] = useState(false);

  const selectedPair = pairs.find((p) => p.symbol === pair) ?? pairs[0];
  const val = parseFloat(amount) || 0;
  const total = val * selectedPair.price;
  const availBal = side === "buy" ? (user?.balance || 0) : (user?.cryptoBalance || 0);

  const loadTrades = async () => {
    if (!user) return;
    const res = await fetch("/api/spot-trading", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setTrades((data.trades || []) as Trade[]);
    }
  };

  useEffect(() => {
    loadTrades();
    fetch("/api/crypto-prices")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.pairs?.length) setPairs(data.pairs);
        setPricesLoaded(true);
      });
  }, [user]);

  const handleTrade = async () => {
    if (!user) return;
    if (!val || val <= 0) { addToast("Enter a valid amount", "error"); return; }

    const cost = side === "buy" ? total : val;
    if (cost > availBal) { addToast("Insufficient balance", "error"); return; }

    const res = await fetch("/api/spot-trading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pair, side, amount: val }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Trade failed", "error");
      return;
    }

    await refreshUser();
    setAmount("");
    addToast(`${side === "buy" ? "Bought" : "Sold"} ${val} ${pair.split("/")[0]} at $${selectedPair.price.toLocaleString()}`, "success");
    loadTrades();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-xl font-semibold">Spot Trading</h2>
        <p className="text-white/55 text-[13px] mt-1">Buy and sell crypto assets instantly</p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
        {/* Market pairs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden min-w-0"
        >
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-white font-semibold text-[14px]">Market Pairs</h3>
            <span className="text-emerald-400 text-[10px] font-semibold border border-emerald-500/50 px-2.5 py-1 rounded-md">
              ● Live
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-white/[0.04]">
                  <th className="text-left text-white/55 font-medium px-3 sm:px-5 py-3">Pair</th>
                  <th className="text-right text-white/55 font-medium px-3 sm:px-5 py-3">Price</th>
                  <th className="text-right text-white/55 font-medium px-3 sm:px-5 py-3">24h</th>
                  <th className="text-right text-white/55 font-medium px-3 sm:px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {!pricesLoaded ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/[0.03]">
                      {Array.from({ length: 4 }).map((__, j) => (
                        <td key={j} className="px-3 sm:px-5 py-3">
                          <div className="h-4 bg-white/[0.05] rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : pairs.map((p) => (
                  <tr key={p.symbol} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-3 sm:px-5 py-3 text-white font-semibold whitespace-nowrap">{p.symbol}</td>
                    <td className="px-3 sm:px-5 py-3 text-white/70 text-right whitespace-nowrap">${p.price.toLocaleString()}</td>
                    <td className={`px-3 sm:px-5 py-3 text-right font-medium whitespace-nowrap ${p.up ? "text-emerald-400" : "text-red-400"}`}>
                      <span className="flex items-center justify-end gap-1">
                        {p.up ? <ChevronUp size={13} /> : <ChevronDown size={13} />}{p.change}
                      </span>
                    </td>
                    <td className="px-3 sm:px-5 py-3 text-right">
                      <button onClick={() => setPair(p.symbol)}
                        className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                          pair === p.symbol
                            ? "border-brand-gold text-brand-gold"
                            : "border-white/[0.1] text-white/50 hover:border-brand-gold/50 hover:text-brand-gold"
                        }`}
                      >
                        Trade
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Trade form */}
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-4"
          >
            <h3 className="text-white font-semibold text-[14px]">Place Order</h3>

            <div className="flex gap-2 border border-white/[0.08] rounded-lg p-1">
              <button onClick={() => setSide("buy")}
                className={`flex-1 py-2.5 rounded-md text-[13px] font-semibold transition-all border ${
                  side === "buy"
                    ? "border-emerald-500 text-emerald-400"
                    : "border-transparent text-white/55 hover:text-white/70"
                }`}
              >Buy</button>
              <button onClick={() => setSide("sell")}
                className={`flex-1 py-2.5 rounded-md text-[13px] font-semibold transition-all border ${
                  side === "sell"
                    ? "border-red-500 text-red-400"
                    : "border-transparent text-white/55 hover:text-white/70"
                }`}
              >Sell</button>
            </div>

            <div>
              <label className="text-white/55 text-[12px] mb-1.5 block">Pair</label>
              <Select value={pair} onChange={setPair} options={pairs.map((p) => ({ value: p.symbol, label: p.symbol }))} />
            </div>

            <div>
              <label className="text-white/55 text-[12px] mb-1.5 block">
                {side === "buy" ? "Amount to buy (units)" : "Amount to sell (units)"}
              </label>
              <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-[13px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
              />
            </div>

            <div className="bg-white/[0.03] rounded-lg p-3 space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-white/55">Price per unit</span>
                <span className="text-white font-medium">
                  {pricesLoaded ? `$${selectedPair.price.toLocaleString()}` : "Loading..."}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/55">{side === "buy" ? "Total cost" : "You receive"}</span>
                <span className="text-white font-semibold">${total > 0 ? total.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}</span>
              </div>
              <div className="flex justify-between border-t border-white/[0.06] pt-2">
                <span className="text-white/55">{side === "buy" ? "Fiat balance" : "Crypto balance"}</span>
                <span className={`font-medium ${availBal < total && val > 0 ? "text-red-400" : "text-white"}`}>${availBal.toLocaleString()}</span>
              </div>
            </div>

            <button onClick={handleTrade}
              className={`w-full py-3.5 rounded-xl text-[13px] font-semibold transition-colors flex items-center justify-center gap-2 ${side === "buy" ? "bg-emerald-500 hover:bg-emerald-400 text-white" : "bg-red-500 hover:bg-red-400 text-white"}`}
            >
              {side === "buy" ? "Buy" : "Sell"} {pair.split("/")[0]}
              <ArrowRight size={14} />
            </button>
          </motion.div>

          {/* Recent trades */}
          {trades.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center gap-2">
                <TrendingUp size={14} className="text-brand-gold" />
                <h3 className="text-white font-semibold text-[13px]">My Recent Trades</h3>
              </div>
              <div className="divide-y divide-white/[0.04]">
                {trades.map((t) => (
                  <div key={t.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            t.side === "buy"
                              ? "border-emerald-500/60 text-emerald-400"
                              : "border-red-500/60 text-red-400"
                          }`}>
                          {t.side.toUpperCase()}
                        </span>
                        <span className="text-white text-[12px] font-medium">{t.symbol}</span>
                      </div>
                      <p className="text-white/40 text-[10px] mt-0.5">{new Date(t.created_at).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white text-[12px] font-semibold">{t.amount} units</p>
                      <p className="text-white/55 text-[11px]">${Number(t.total).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
