import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, TrendingUp, TrendingDown, Loader, ChevronUp, Filter } from 'lucide-react';
import type { Transaction, TransactionFilters } from '../types';
import { supabase } from '../config/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { TransactionCard } from '../components/transactions/TransactionCard';
import { FilterModal } from '../components/transactions/FilterModal';

const ITEMS_PER_PAGE = 100;

export const Transactions: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [filters, setFilters] = useState<TransactionFilters>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const offsetRef = useRef(0);

    // Fetch transactions with server-side filtering and pagination
    const fetchTransactions = useCallback(async (loadMore = false) => {
        if (!user) return;

        if (loadMore) {
            setLoadingMore(true);
        } else {
            setLoading(true);
            offsetRef.current = 0;
        }

        try {
            let query = supabase
                .from('transactions')
                .select('*', { count: 'exact' })
                .eq('user_id', user.id)
                .eq('type', activeTab);

            // Apply filters
            if (filters.category) {
                query = query.eq('category', filters.category);
            }
            if (filters.startDate) {
                query = query.gte('transaction_date', filters.startDate);
            }
            if (filters.endDate) {
                query = query.lte('transaction_date', filters.endDate);
            }

            // Apply pagination
            const currentOffset = loadMore ? offsetRef.current : 0;
            query = query
                .order('transaction_date', { ascending: false })
                .range(currentOffset, currentOffset + ITEMS_PER_PAGE - 1);

            const { data, error, count } = await query;

            if (error) throw error;

            if (loadMore) {
                setTransactions(prev => [...prev, ...(data || [])]);
                offsetRef.current = currentOffset + ITEMS_PER_PAGE;
            } else {
                setTransactions(data || []);
                offsetRef.current = ITEMS_PER_PAGE;
            }

            // Check if there are more items
            setHasMore((count || 0) > (loadMore ? offsetRef.current : ITEMS_PER_PAGE));

        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [user, activeTab, filters]);

    // Fetch categories for filter dropdown
    const fetchCategories = useCallback(async () => {
        if (!user) return;

        try {
            const { data, error } = await supabase
                .from('transactions')
                .select('category')
                .eq('user_id', user.id)
                .eq('type', activeTab);

            if (!error && data) {
                const uniqueCategories = [...new Set(data.map((t) => t.category))].sort();
                setCategories(uniqueCategories);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    }, [user, activeTab]);

    // Fetch data when user, activeTab, or filters change
    useEffect(() => {
        if (user) {
            fetchTransactions();
            fetchCategories();
        }
    }, [user, activeTab, filters, fetchTransactions, fetchCategories]);

    // Handle scroll for "Scroll to Top" button
    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 400);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleAddTransaction = () => {
        setEditingTransaction(null);
        setIsModalOpen(true);
    };

    const handleEditTransaction = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setEditingTransaction(null);
    };

    const handleModalSuccess = () => {
        fetchTransactions();
        fetchCategories();
    };

    const handleDeleteSuccess = () => {
        fetchTransactions();
    };

    const handleLoadMore = () => {
        fetchTransactions(true);
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleApplyFilters = (newFilters: TransactionFilters) => {
        setFilters(newFilters);
    };

    const handleTabChange = (tab: 'income' | 'expense') => {
        setActiveTab(tab);
        setFilters({}); // Clear filters when switching tabs
    };

    // Calculate totals
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);

    const hasActiveFilters = filters.category || filters.startDate || filters.endDate;
    const activeFilterCount = Object.keys(filters).filter(k => filters[k as keyof TransactionFilters]).length;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                    Transactions
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Track your income and expenses
                </p>
            </div>

            {/* Tabs and Filter Button */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* Tabs */}
                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                    <button
                        onClick={() => handleTabChange('expense')}
                        className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'expense'
                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-md'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <TrendingDown className="w-4 h-4" />
                            Expense
                        </div>
                    </button>
                    <button
                        onClick={() => handleTabChange('income')}
                        className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'income'
                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-md'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Income
                        </div>
                    </button>
                </div>

                {/* Filter Button */}
                <button
                    onClick={() => setIsFilterModalOpen(true)}
                    className="relative px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                    <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">Filters</span>
                    {hasActiveFilters && (
                        <span className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                            {activeFilterCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Active Filters:
                    </span>
                    {filters.category && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-full text-sm">
                            Category: {filters.category}
                        </span>
                    )}
                    {filters.startDate && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-full text-sm">
                            From: {filters.startDate}
                        </span>
                    )}
                    {filters.endDate && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-full text-sm">
                            To: {filters.endDate}
                        </span>
                    )}
                    <button
                        onClick={() => setFilters({})}
                        className="ml-auto text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        Clear All
                    </button>
                </div>
            )}

            {/* Total Summary */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <p className="text-sm opacity-80 mb-1">
                    Total {activeTab === 'income' ? 'Income' : 'Expense'}
                </p>
                <p className="text-3xl font-bold">
                    {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: totalAmount % 1 !== 0 ? 2 : 0,
                        maximumFractionDigits: totalAmount % 1 !== 0 ? 2 : 0,
                    }).format(totalAmount)}
                </p>
                <p className="text-sm opacity-80 mt-1">
                    {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                    {hasActiveFilters && ' (filtered)'}
                </p>
            </div>

            {/* Transactions List */}
            {loading ? (
                <div className="flex items-center justify-center h-96">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : transactions.length === 0 ? (
                <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        {activeTab === 'income' ? (
                            <TrendingUp className="w-12 h-12 text-gray-400" />
                        ) : (
                            <TrendingDown className="w-12 h-12 text-gray-400" />
                        )}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        No {activeTab} transactions yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {hasActiveFilters
                            ? 'No transactions match your filters. Try adjusting your filter criteria.'
                            : `Start by adding your first ${activeTab} transaction`}
                    </p>
                    {!hasActiveFilters && (
                        <button
                            onClick={handleAddTransaction}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
                        >
                            Add Transaction
                        </button>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {transactions.map((transaction) => (
                            <TransactionCard
                                key={transaction.id}
                                transaction={transaction}
                                onEdit={handleEditTransaction}
                                onDelete={handleDeleteSuccess}
                            />
                        ))}
                    </div>

                    {/* Load More Button */}
                    {hasMore && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                className="px-8 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingMore ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Loading...
                                    </>
                                ) : (
                                    <>
                                        <Loader className="w-5 h-5" />
                                        Load More
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Floating Action Button */}
            <button
                onClick={handleAddTransaction}
                className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-2xl hover:shadow-3xl hover:scale-110 transition-all z-40"
                aria-label="Add transaction"
            >
                <Plus className="w-6 h-6" />
            </button>

            {/* Scroll to Top Button */}
            {showScrollTop && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-24 right-6 p-4 rounded-full bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 shadow-2xl hover:shadow-3xl hover:scale-110 transition-all z-40 animate-fade-in"
                    aria-label="Scroll to top"
                >
                    <ChevronUp className="w-6 h-6" />
                </button>
            )}

            {/* Transaction Modal */}
            <TransactionModal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                onSuccess={handleModalSuccess}
                transaction={editingTransaction}
                defaultType={activeTab}
            />

            {/* Filter Modal */}
            <FilterModal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                filters={filters}
                onApply={handleApplyFilters}
                categories={categories}
            />
        </div>
    );
};
