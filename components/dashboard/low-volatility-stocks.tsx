"use client";

import { motion } from "framer-motion";
import { Shield } from "lucide-react";

const stocks = [
  { symbol: "JNJ", name: "Johnson & Johnson", price: "$155.20", beta: "0.54", yield: "3.05%" },
  { symbol: "PG", name: "Procter & Gamble", price: "$162.45", beta: "0.42", yield: "2.35%" },
  { symbol: "KO", name: "Coca-Cola", price: "$60.12", beta: "0.59", yield: "3.10%" },
  { symbol: "PEP", name: "PepsiCo", price: "$168.90", beta: "0.55", yield: "2.95%" },
  { symbol: "MCD", name: "McDonald's", price: "$285.30", beta: "0.68", yield: "2.30%" },
];

export function LowVolatilityStocks() {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            Low Volatility Assets
          </h3>
          <p className="text-sm text-zinc-400">Recommended defensive positions (Beta &lt; 0.7)</p>
        </div>
      </div>
      
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-zinc-400 uppercase bg-white/5">
            <tr>
              <th className="px-4 py-3 font-medium rounded-tl-lg">Asset</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Beta</th>
              <th className="px-4 py-3 font-medium rounded-tr-lg">Div Yield</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((stock, i) => (
              <tr key={stock.symbol} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{stock.symbol}</div>
                  <div className="text-xs text-zinc-500">{stock.name}</div>
                </td>
                <td className="px-4 py-3 font-medium text-zinc-300">{stock.price}</td>
                <td className="px-4 py-3 text-emerald-400 font-medium">{stock.beta}</td>
                <td className="px-4 py-3 text-indigo-400">{stock.yield}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
