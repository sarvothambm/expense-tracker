'use client';

import { useState } from 'react';
import { Trash2, Calendar, FileText, ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react';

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

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionDeleted: () => void;
}

export default function TransactionList({
  transactions,
  onTransactionDeleted,
}: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/transactions?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete transaction');
      }

      onTransactionDeleted();
    } catch (err: any) {
      alert(err.message || 'Error deleting transaction');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    if (!t.categoryId) return false;
    if (filterType === 'all') return true;
    return t.categoryId?.type === filterType;
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(val);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full">
      {/* Header and Filter */}
      <div className="p-5 sm:p-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">Recent Transactions</h3>
          <p className="text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5">Review your latest entries</p>
        </div>

        <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850 self-stretch sm:self-auto justify-center">
          {(['all', 'income', 'expense'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize cursor-pointer ${
                filterType === type
                  ? 'bg-slate-850 text-white border border-slate-750'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* List content */}
      <div className="flex-1 overflow-y-auto max-h-[500px] divide-y divide-slate-800/60 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p className="text-sm font-medium">No transactions found</p>
            <p className="text-xs text-slate-600 mt-1">Try logging a new transaction above</p>
          </div>
        ) : (
          filteredTransactions.map((t) => {
            const isExpense = t.categoryId?.type === 'expense';
            return (
              <div
                key={t._id}
                className="p-4 sm:px-6 flex items-center justify-between hover:bg-slate-800/30 transition-all group gap-3"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  {/* Icon Indicator - hidden on extra small viewports */}
                  <div
                    className={`p-2 rounded-xl border shrink-0 hidden xs:block ${
                      isExpense
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {isExpense ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownLeft className="h-4 w-4" />
                    )}
                  </div>

                  {/* Transaction Info */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="font-semibold text-xs sm:text-sm text-slate-200 truncate max-w-[140px] sm:max-w-none">
                        {t.description || t.categoryId?.name || 'Uncategorized'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${
                          isExpense
                            ? 'bg-rose-500/5 border-rose-500/10 text-rose-400'
                            : 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400'
                        }`}
                      >
                        {t.categoryId?.name || 'Uncategorized'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3.5 mt-1 text-[10px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        {formatDate(t.date)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Amount and Delete Action */}
                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <span
                    className={`font-bold text-sm sm:text-base whitespace-nowrap ${
                      isExpense ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {isExpense ? '-' : '+'}
                    {formatCurrency(t.amount)}
                  </span>

                  <button
                    onClick={() => handleDelete(t._id)}
                    disabled={deletingId === t._id}
                    className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 rounded-xl transition-all opacity-100 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    title="Delete transaction"
                  >
                    {deletingId === t._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-400" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
