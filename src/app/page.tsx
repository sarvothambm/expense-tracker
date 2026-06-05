'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Navbar from '@/components/Navbar';
import DashboardSummary from '@/components/DashboardSummary';
import CategoryChart from '@/components/CategoryChart';
import TransactionForm from '@/components/TransactionForm';
import TransactionList from '@/components/TransactionList';
import { Loader2, Calendar } from 'lucide-react';

interface Category {
  _id: string;
  name: string;
  type: 'income' | 'expense';
}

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

export default function Dashboard() {
  const router = useRouter();
  const { status } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  
  // Month filter states
  // We default to the current month/year in 'YYYY-MM' format
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const data = await res.json();
        const txs: Transaction[] = data.transactions || [];
        setTransactions(txs);
        
        // Dynamically compute unique months from transaction history
        const monthsSet = new Set<string>();
        monthsSet.add(currentMonthStr); // Always offer the current month
        
        txs.forEach((tx) => {
          if (tx.date) {
            const m = tx.date.slice(0, 7); // Format: 'YYYY-MM'
            monthsSet.add(m);
          }
        });
        
        // Sort months in descending order (newest first)
        const sortedMonths = Array.from(monthsSet).sort().reverse();
        setAvailableMonths(sortedMonths);
      }
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
  };

  const loadAllData = async () => {
    setLoadingData(true);
    await Promise.all([fetchCategories(), fetchTransactions()]);
    setLoadingData(false);
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      loadAllData();
    }
  }, [status, router]);

  // Filter transactions based on selection
  const filteredTransactions = transactions.filter((tx) => {
    if (selectedMonth === 'all') return true;
    if (!tx.date) return false;
    return tx.date.startsWith(selectedMonth);
  });

  const getMonthName = (monthStr: string) => {
    if (monthStr === 'all') return 'All Time';
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (status === 'loading' || (status === 'authenticated' && loadingData)) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-slate-950 min-h-screen p-4 text-center">
        <Loader2 className="animate-spin h-10 w-10 text-indigo-500" />
        <span className="text-sm font-semibold text-slate-400 mt-4">
          Securing session & loading ledger...
        </span>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null; // Let the router redirect
  }

  return (
    <div className="min-h-full bg-slate-950 flex flex-col text-slate-100 pb-12 relative overflow-x-hidden">
      {/* Premium Background highlights */}
      <div className="absolute top-0 right-10 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 flex-1 w-full space-y-6 sm:space-y-8 z-10">
        
        {/* Month Selector Panel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800/80 p-4 rounded-2xl backdrop-blur-xl">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Financial Dashboard</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Viewing insights for {getMonthName(selectedMonth)}
            </p>
          </div>
          
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4.5 w-4.5 text-indigo-400 shrink-0" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="flex-1 sm:w-48 px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer"
            >
              <option value="all">All Time</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {getMonthName(m)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Top Summary - receives pre-filtered transactions */}
        <DashboardSummary transactions={filteredTransactions} isAllTime={selectedMonth === 'all'} />

        {/* Mid Section Grid */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 h-full">
            <CategoryChart transactions={filteredTransactions} />
          </div>

          <div className="lg:col-span-7 h-full">
            <TransactionForm
              categories={categories}
              onTransactionAdded={fetchTransactions}
              onCategoryAdded={fetchCategories}
            />
          </div>
        </div>

        {/* Bottom Section - receives pre-filtered transactions */}
        <TransactionList
          transactions={filteredTransactions}
          onTransactionDeleted={fetchTransactions}
        />
      </main>
    </div>
  );
}
