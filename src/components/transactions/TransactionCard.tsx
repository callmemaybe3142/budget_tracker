import React, { useState } from 'react';
import { MoreVertical, Edit, Trash2, Image as ImageIcon, Calendar, FileText } from 'lucide-react';
import type { Transaction } from '../../types';
import { supabase } from '../../config/supabaseClient';
import { toast } from 'react-toastify';

interface TransactionCardProps {
    transaction: Transaction;
    onEdit: (transaction: Transaction) => void;
    onDelete: () => void;
}

// Category icon mapping
const getCategoryIcon = (category: string): string => {
    const categoryLower = category.toLowerCase();

    const iconMap: { [key: string]: string } = {
        food: '🍔',
        transport: '🚗',
        shopping: '🛍️',
        entertainment: '🎬',
        health: '🏥',
        education: '📚',
        utilities: '💡',
        salary: '💰',
        freelance: '💼',
        investment: '📈',
        gift: '🎁',
        rent: '🏠',
        insurance: '🛡️',
        other: '📌',
    };

    for (const [key, icon] of Object.entries(iconMap)) {
        if (categoryLower.includes(key)) {
            return icon;
        }
    }

    return '📌'; // Default icon
};

export const TransactionCard: React.FC<TransactionCardProps> = ({
    transaction,
    onEdit,
    onDelete,
}) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this transaction?')) {
            return;
        }

        setDeleting(true);
        try {
            const { error } = await supabase
                .from('transactions')
                .delete()
                .eq('id', transaction.id);

            if (error) throw error;

            toast.success('Transaction deleted successfully!');
            onDelete();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to delete transaction';
            toast.error(errorMessage);
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatAmount = (amount: number) => {
        // Check if amount has decimal places
        const hasDecimals = amount % 1 !== 0;

        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: hasDecimals ? 2 : 0,
            maximumFractionDigits: hasDecimals ? 2 : 0,
        }).format(amount);
    };

    return (
        <>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all p-4 border border-gray-200 dark:border-gray-700 relative group">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                        {/* Category Icon */}
                        <div className="text-3xl">{getCategoryIcon(transaction.category)}</div>

                        {/* Category & Description */}
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                {transaction.category}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {transaction.description}
                            </p>
                        </div>
                    </div>

                    {/* Actions Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <MoreVertical className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>

                        {showMenu && (
                            <>
                                {/* Backdrop to close menu */}
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowMenu(false)}
                                />

                                {/* Menu */}
                                <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-700 rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 py-1 min-w-[120px]">
                                    <button
                                        onClick={() => {
                                            onEdit(transaction);
                                            setShowMenu(false);
                                        }}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                                    >
                                        <Edit className="w-4 h-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleDelete();
                                            setShowMenu(false);
                                        }}
                                        disabled={deleting}
                                        className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 disabled:opacity-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        {deleting ? 'Deleting...' : 'Delete'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Amount */}
                <div className={`text-2xl font-bold mb-2 ${transaction.type === 'income'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                    }`}>
                    {transaction.type === 'income' ? '+' : '-'} {formatAmount(transaction.amount)}
                </div>

                {/* Date */}
                <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-2">
                    <Calendar className="w-4 h-4" />
                    {formatDate(transaction.transaction_date)}
                </div>

                {/* Voucher Thumbnail */}
                {transaction.voucher_url && (
                    <button
                        onClick={() => setShowImageModal(true)}
                        className="mt-2 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        <ImageIcon className="w-4 h-4" />
                        View Voucher
                    </button>
                )}

                {/* Remark */}
                {transaction.remark && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 italic border-t border-gray-200 dark:border-gray-700 pt-2">
                        "{transaction.remark}"
                    </p>
                )}
            </div>

            {/* Image Modal */}
            {showImageModal && transaction.voucher_url && (
                <>
                    <div
                        className="fixed inset-0 bg-black/80 z-50 animate-fade-in"
                        onClick={() => setShowImageModal(false)}
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                        <div className="pointer-events-auto max-w-4xl max-h-[90vh] relative">
                            <button
                                onClick={() => setShowImageModal(false)}
                                className="absolute -top-10 right-0 p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            <img
                                src={transaction.voucher_url}
                                alt="Voucher"
                                className="max-w-full max-h-[90vh] rounded-lg shadow-2xl"
                            />
                        </div>
                    </div>
                </>
            )}
        </>
    );
};

function X(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </svg>
    );
}
