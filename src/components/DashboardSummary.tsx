'use client';

import { ArrowDownLeft, ArrowUpRight, TrendingUp } from 'lucide-react';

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

interface DashboardSummaryProps {
  transactions: Transaction[];
}

export default function DashboardSummary({ transactions }: DashboardSummaryProps) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Filter transactions for current month
  const currentMonthTransactions = transactions.filter((t) => {
    if (!t.date || !t.categoryId) return false;
    const tDate = new Date(t.date);
    return tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth;
  });

  const income = currentMonthTransactions
    .filter((t) => t.categoryId?.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = currentMonthTransactions
    .filter((t) => t.categoryId?.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(val);
  };

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {/* Income Card */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl group hover:border-emerald-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Total Income</span>
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-3xl font-bold tracking-tight text-white">
            {formatCurrency(income)}
          </h3>
          <p className="mt-1 text-xs text-slate-400 font-medium">This month</p>
        </div>
      </div>

      {/* Expenses Card */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl group hover:border-rose-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl group-hover:bg-rose-500/10 transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Total Expenses</span>
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-3xl font-bold tracking-tight text-white">
            {formatCurrency(expenses)}
          </h3>
          <p className="mt-1 text-xs text-slate-400 font-medium">This month</p>
        </div>
      </div>

      {/* Net Balance Card */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl group hover:border-indigo-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Net Balance</span>
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3
            className={`text-3xl font-bold tracking-tight transition-colors ${balance >= 0 ? 'text-white' : 'text-rose-400'
              }`}
          >
            {formatCurrency(balance)}
          </h3>
          <p className="mt-1 text-xs text-slate-400 font-medium">This month</p>
        </div>
      </div>
    </div>
  );
}
