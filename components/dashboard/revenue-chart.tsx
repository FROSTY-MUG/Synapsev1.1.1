"use client";

import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { month: "Jan", actual: 300, expected: 320, predicted: 280 },
  { month: "Feb", actual: 350, expected: 340, predicted: 310 },
  { month: "Mar", actual: 400, expected: 380, predicted: 350 },
  { month: "Apr", actual: 380, expected: 420, predicted: 390 },
  { month: "May", actual: 450, expected: 460, predicted: 420 },
  { month: "Jun", actual: 500, expected: 480, predicted: 450 },
  { month: "Jul", actual: 550, expected: 520, predicted: 480 },
  { month: "Aug", actual: 600, expected: 580, predicted: 520 },
  { month: "Sep", actual: 580, expected: 620, predicted: 560 },
  { month: "Oct", actual: 650, expected: 680, predicted: 600 },
  { month: "Nov", actual: 700, expected: 720, predicted: 650 },
  { month: "Dec", actual: 800, expected: 780, predicted: 700 },
];

export function RevenueChart() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 shrink-0">
        <h3 className="text-lg font-semibold text-white">Revenue Analysis</h3>
        <p className="text-sm text-zinc-400">Actual vs Expected vs Last Year Predicted (in thousands)</p>
      </div>
      
      <div className="flex-1 w-full min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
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
              contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#18181b', color: '#fff' }}
              formatter={(value: unknown) => [`$${Number(value ?? 0)}k`, '']}
            />
            <Area 
              type="monotone" 
              dataKey="predicted" 
              stroke="#52525b" 
              strokeDasharray="5 5"
              fill="none" 
              name="Last Year Predicted"
            />
            <Area 
              type="monotone" 
              dataKey="expected" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorExpected)" 
              name="Expected"
            />
            <Area 
              type="monotone" 
              dataKey="actual" 
              stroke="#818cf8" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorActual)" 
              name="Actual"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
