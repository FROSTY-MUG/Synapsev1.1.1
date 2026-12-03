"use client";

import { motion } from "framer-motion";
import { DollarSign, TrendingUp, TrendingDown, Wallet, Target, Activity } from "lucide-react";

const metrics = [
  {
    title: "Actual Revenue",
    value: "$4.2M",
    change: "+12.5%",
    trend: "up",
    icon: DollarSign,
  },
  {
    title: "Expected Revenue",
    value: "$4.5M",
    change: "-6.6%",
    trend: "down",
    icon: Target,
  },
  {
    title: "Last Year Predicted",
    value: "$3.8M",
    change: "+10.5%",
    trend: "up",
    icon: Activity,
  },
  {
    title: "Current Cash",
    value: "$1.8M",
    change: "+2.4%",
    trend: "up",
    icon: Wallet,
  },
  {
    title: "Profit Margin",
    value: "24.5%",
    change: "+1.2%",
    trend: "up",
    icon: TrendingUp,
  },
  {
    title: "Future Prediction (Q3)",
    value: "$5.1M",
    change: "+21.4%",
    trend: "up",
    icon: TrendingUp,
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export function MetricsCards() {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {metrics.map((metric, i) => (
        <motion.div 
          key={metric.title}
          variants={item}
          className="bg-[#18181b] p-6 rounded-2xl border border-white/5 shadow-sm hover:border-white/10 transition-colors"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-zinc-400">{metric.title}</h3>
            <div className="p-2 bg-white/5 rounded-lg">
              <metric.icon className="w-4 h-4 text-zinc-300" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-white">{metric.value}</span>
            <span className={`text-sm font-medium ${metric.trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
              {metric.change}
            </span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
