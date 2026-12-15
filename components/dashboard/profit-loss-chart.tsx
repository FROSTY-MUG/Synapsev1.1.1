"use client";

import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";

const data = [
  { month: "Jan", profit: 120, loss: -40, margin: 25 },
  { month: "Feb", profit: 150, loss: -50, margin: 28 },
  { month: "Mar", profit: 180, loss: -60, margin: 30 },
  { month: "Apr", profit: 160, loss: -70, margin: 22 },
  { month: "May", profit: 210, loss: -50, margin: 32 },
  { month: "Jun", profit: 240, loss: -80, margin: 28 },
];

export function ProfitLossChart() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 shrink-0">
        <h3 className="text-lg font-semibold text-white">Profit & Loss Margin</h3>
        <p className="text-sm text-zinc-400">Monthly breakdown (in thousands)</p>
      </div>
      
      <div className="flex-1 w-full min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} stackOffset="sign">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#a1a1aa' }}
              dy={10}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#a1a1aa' }}
              tickFormatter={(value) => `$${value}k`}
            />
            <Tooltip 
              cursor={{ fill: '#27272a' }}
              contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#18181b', color: '#fff' }}
              formatter={(value: unknown) => [`$${Math.abs(Number(value ?? 0))}k`, '']}
            />
            <ReferenceLine y={0} stroke="#3f3f46" />
            <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Profit" stackId="stack" />
            <Bar dataKey="loss" fill="#ef4444" radius={[0, 0, 4, 4]} name="Loss" stackId="stack" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
