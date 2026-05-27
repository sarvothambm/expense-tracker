'use client';

import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface Transaction {
  _id: string;
  amount: number;
  description: string;
  date: string;
  categoryId: {
    _id: string;
    name: string;
    type: 'income' | 'expense';
  };
}

interface CategoryChartProps {
  transactions: Transaction[];
}

const COLORS = [
  '#6366f1', // Indigo
  '#a855f7', // Violet
  '#ec4899', // Pink
  '#3b82f6', // Blue
  '#14b8a6', // Teal
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#10b981', // Emerald
];

export default function CategoryChart({ transactions }: CategoryChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter and process expenses
  const expenses = transactions.filter((t) => t.categoryId?.type === 'expense');

  // Group by category name
  const categoryDataMap: { [key: string]: number } = {};
  expenses.forEach((t) => {
    const catName = t.categoryId?.name || 'Uncategorized';
    categoryDataMap[catName] = (categoryDataMap[catName] || 0) + t.amount;
  });

  const chartData = Object.keys(categoryDataMap).map((name) => ({
    name,
    value: parseFloat(categoryDataMap[name].toFixed(2)),
  })).sort((a, b) => b.value - a.value);

  const totalExpense = chartData.reduce((sum, item) => sum + item.value, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(val);
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const percentage = totalExpense > 0 ? ((payload[0].value / totalExpense) * 100).toFixed(1) : '0.0';
      return (
        <div className="bg-slate-900 border border-slate-850 px-4 py-3 rounded-xl shadow-2xl">
          <p className="text-xs font-semibold text-slate-400">{payload[0].name}</p>
          <p className="text-lg font-bold text-white mt-0.5">{formatCurrency(payload[0].value)}</p>
          <p className="text-xs font-medium text-indigo-400 mt-0.5">{percentage}% of total</p>
        </div>
      );
    }
    return null;
  };

  if (!mounted) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500 bg-slate-900 border border-slate-800/80 rounded-2xl">
        Loading chart assets...
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex flex-col items-center justify-center text-slate-500 bg-slate-900 border border-slate-800/80 rounded-2xl p-6">
        <p className="text-sm font-medium">No expenses logged yet</p>
        <p className="text-xs text-slate-500 mt-1">Add your first expense transaction to view the breakdown</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col h-full justify-between">
      <div>
        <h3 className="text-lg font-bold text-white tracking-tight">Expense Breakdown</h3>
        <p className="text-xs text-slate-400 font-medium mt-1">Distribution by categories</p>
      </div>

      <div className="h-[240px] w-full mt-4 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-slate-300 font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-2 max-h-[120px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {chartData.map((item, index) => {
          const percentage = totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(0) : '0';
          return (
            <div key={item.name} className="flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full block shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-slate-300 truncate max-w-[130px]">{item.name}</span>
              </div>
              <div className="text-slate-400 flex items-center gap-2">
                <span>{formatCurrency(item.value)}</span>
                <span className="bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-800/40 text-[10px] text-slate-500 font-bold">
                  {percentage}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
