import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Wallet, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { supabase } from '../config/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import type { Transaction } from '../types';

interface CategoryTotal {
    category: string;
    total: number;
}

interface MonthlyData {
    month: string;
    income: number;
    expense: number;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#f97316'];

export const Summary: React.FC = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState({
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
    });

    // Fetch transactions
    useEffect(() => {
        const fetchTransactions = async () => {
            if (!user) return;

            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('transactions')
                    .select('*')
                    .eq('user_id', user.id)
                    .gte('transaction_date', dateRange.startDate)
                    .lte('transaction_date', dateRange.endDate)
                    .order('transaction_date', { ascending: true });

                if (error) throw error;
                setTransactions(data || []);
            } catch (error) {
                console.error('Error fetching transactions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, [user, dateRange]);

    // Calculate stats
    const totalIncome = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalBalance = totalIncome - totalExpense;

    // Category breakdown for expenses
    const expenseByCategory: CategoryTotal[] = transactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => {
            const existing = acc.find((item) => item.category === t.category);
            if (existing) {
                existing.total += t.amount;
            } else {
                acc.push({ category: t.category, total: t.amount });
            }
            return acc;
        }, [] as CategoryTotal[])
        .sort((a, b) => b.total - a.total);

    // Monthly income vs expense
    const monthlyData: MonthlyData[] = transactions.reduce((acc, t) => {
        const month = new Date(t.transaction_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const existing = acc.find((item) => item.month === month);

        if (existing) {
            if (t.type === 'income') {
                existing.income += t.amount;
            } else {
                existing.expense += t.amount;
            }
        } else {
            acc.push({
                month,
                income: t.type === 'income' ? t.amount : 0,
                expense: t.type === 'expense' ? t.amount : 0,
            });
        }
        return acc;
    }, [] as MonthlyData[]);

    const formatCurrency = (amount: number) => {
        const hasDecimals = amount % 1 !== 0;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: hasDecimals ? 2 : 0,
            maximumFractionDigits: hasDecimals ? 2 : 0,
        }).format(amount);
    };

    const handleQuickFilter = (type: 'month' | 'year' | 'all') => {
        const now = new Date();
        let startDate: string;

        switch (type) {
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
                break;
            case 'all':
                startDate = '2000-01-01';
                break;
        }

        setDateRange({
            startDate,
            endDate: now.toISOString().split('T')[0],
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                    Summary
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Overview of your financial activity
                </p>
            </div>

            {/* Date Range Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Date Range</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Start Date */}
                    <div className="space-y-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            From
                        </label>
                        <input
                            type="date"
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                        />
                    </div>

                    {/* End Date */}
                    <div className="space-y-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            To
                        </label>
                        <input
                            type="date"
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                        />
                    </div>

                    {/* Quick Filters */}
                    <div className="lg:col-span-3 flex flex-wrap gap-2 items-end">
                        <button
                            onClick={() => handleQuickFilter('month')}
                            className="px-4 py-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors text-sm font-medium"
                        >
                            This Month
                        </button>
                        <button
                            onClick={() => handleQuickFilter('year')}
                            className="px-4 py-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors text-sm font-medium"
                        >
                            This Year
                        </button>
                        <button
                            onClick={() => handleQuickFilter('all')}
                            className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                        >
                            All Time
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Total Balance */}
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                        <Wallet className="w-8 h-8 opacity-80" />
                        <span className="text-sm opacity-80">Balance</span>
                    </div>
                    <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
                    <p className="text-sm opacity-80 mt-1">
                        {transactions.length} transactions
                    </p>
                </div>

                {/* Total Income */}
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                        <TrendingUp className="w-8 h-8 opacity-80" />
                        <span className="text-sm opacity-80">Income</span>
                    </div>
                    <p className="text-3xl font-bold">{formatCurrency(totalIncome)}</p>
                    <p className="text-sm opacity-80 mt-1">
                        {transactions.filter((t) => t.type === 'income').length} transactions
                    </p>
                </div>

                {/* Total Expense */}
                <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between mb-2">
                        <TrendingDown className="w-8 h-8 opacity-80" />
                        <span className="text-sm opacity-80">Expense</span>
                    </div>
                    <p className="text-3xl font-bold">{formatCurrency(totalExpense)}</p>
                    <p className="text-sm opacity-80 mt-1">
                        {transactions.filter((t) => t.type === 'expense').length} transactions
                    </p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Expense by Category - Pie Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                        Expense by Category
                    </h3>
                    {expenseByCategory.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={expenseByCategory as any}
                                    dataKey="total"
                                    nameKey="category"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label
                                >
                                    {expenseByCategory.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: any) => formatCurrency(value as number)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                            No expense data available
                        </div>
                    )}
                </div>

                {/* Income vs Expense - Bar Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                        Income vs Expense
                    </h3>
                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                <XAxis dataKey="month" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" tickFormatter={(value) => `$${value}`} />
                                <Tooltip formatter={(value: any) => formatCurrency(value as number)} />
                                <Legend />
                                <Bar dataKey="income" fill="#10b981" name="Income" />
                                <Bar dataKey="expense" fill="#ef4444" name="Expense" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                            No data available
                        </div>
                    )}
                </div>
            </div>

            {/* Top Categories */}
            {expenseByCategory.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                        Top Spending Categories
                    </h3>
                    <div className="space-y-3">
                        {expenseByCategory.slice(0, 5).map((cat, index) => {
                            const percentage = (cat.total / totalExpense) * 100;
                            return (
                                <div key={cat.category}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {index + 1}. {cat.category}
                                        </span>
                                        <span className="text-gray-600 dark:text-gray-400">
                                            {formatCurrency(cat.total)} ({percentage.toFixed(1)}%)
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
