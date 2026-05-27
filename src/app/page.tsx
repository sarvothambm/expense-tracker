'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Navbar from '@/components/Navbar';
import DashboardSummary from '@/components/DashboardSummary';
import CategoryChart from '@/components/CategoryChart';
import TransactionForm from '@/components/TransactionForm';
import TransactionList from '@/components/TransactionList';
import { Loader2 } from 'lucide-react';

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
        setTransactions(data.transactions || []);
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

  if (status === 'loading' || (status === 'authenticated' && loadingData)) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-slate-950 min-h-screen">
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
    <div className="min-h-full bg-slate-950 flex flex-col text-slate-100 pb-12">
      {/* Premium Background highlights */}
      <div className="absolute top-0 right-10 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex-1 w-full space-y-8 z-10">
        {/* Top Summary */}
        <DashboardSummary transactions={transactions} />

        {/* Mid Section Grid */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 h-full">
            <CategoryChart transactions={transactions} />
          </div>

          <div className="lg:col-span-7 h-full">
            <TransactionForm
              categories={categories}
              onTransactionAdded={fetchTransactions}
              onCategoryAdded={fetchCategories}
            />
          </div>
        </div>

        {/* Bottom Section */}
        <TransactionList
          transactions={transactions}
          onTransactionDeleted={fetchTransactions}
        />
      </main>
    </div>
  );
}
