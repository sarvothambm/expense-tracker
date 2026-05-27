'use client';

import React, { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';

interface Category {
  _id: string;
  name: string;
  type: 'income' | 'expense';
}

interface TransactionFormProps {
  categories: Category[];
  onTransactionAdded: () => void;
  onCategoryAdded: () => void;
}

export default function TransactionForm({
  categories,
  onTransactionAdded,
  onCategoryAdded,
}: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  // Custom category creation state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filter categories matching current selected type
  const filteredCategories = categories.filter((c) => c.type === type);

  const handleAddCategory = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName.trim(), type }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create category');
      }

      onCategoryAdded();
      setCategoryId(data.category._id);
      setNewCategoryName('');
      setShowAddCategory(false);
      setSuccess('Category added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a positive amount');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description: description.trim(),
          date,
          categoryId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to add transaction');
      }

      // Reset form
      setAmount('');
      setDescription('');
      setCategoryId('');
      setDate(new Date().toISOString().split('T')[0]);

      setSuccess('Transaction added successfully!');
      setTimeout(() => setSuccess(''), 3000);
      onTransactionAdded();
    } catch (err: any) {
      setError(err.message || 'Failed to submit transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
      <h3 className="text-lg font-bold text-white tracking-tight">Add Transaction</h3>
      <p className="text-xs text-slate-400 font-medium mt-1">Log a new financial activity</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2.5 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2.5 rounded-xl text-xs font-semibold">
            {success}
          </div>
        )}

        {/* Transaction Type Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategoryId('');
                setShowAddCategory(false);
              }}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${type === 'expense'
                ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 shadow-md shadow-rose-950/20'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategoryId('');
                setShowAddCategory(false);
              }}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${type === 'income'
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-950/20'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              Income
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label htmlFor="amount" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Amount (INR)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 font-bold text-sm">
              ₹
            </span>
            <input
              id="amount"
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="block w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-semibold"
            />
          </div>
        </div>

        {/* Date Selector */}
        <div>
          <label htmlFor="date" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="block w-full px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-semibold"
          />
        </div>

        {/* Category Selection with Custom Addition inline */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="category" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Category
            </label>
            <button
              type="button"
              onClick={() => setShowAddCategory(!showAddCategory)}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              {showAddCategory ? 'Cancel' : '+ Add Custom'}
            </button>
          </div>

          {!showAddCategory ? (
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="block w-full px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-semibold cursor-pointer"
            >
              <option value="" disabled className="text-slate-600">
                Select category
              </option>
              {filteredCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-semibold"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                disabled={loading || !newCategoryName.trim()}
                className="px-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Create
              </button>
            </div>
          )}
        </div>

        {/* Description Field */}
        <div>
          <label htmlFor="description" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Description
          </label>
          <input
            id="description"
            type="text"
            placeholder="What was this for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block w-full px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-semibold"
          />
        </div>

        {/* Submit Action */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-950/30 hover:shadow-indigo-900/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.01] cursor-pointer"
        >
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : (
            <>
              Add Transaction <Plus className="ml-2 h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
