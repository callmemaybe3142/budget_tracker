import React, { useState, useEffect } from 'react';
import { X, Upload, Calendar, DollarSign, FileText } from 'lucide-react';
import type { Transaction, TransactionFormData } from '../../types';
import { supabase } from '../../config/supabaseClient';
import { uploadVoucher } from '../../utils/imageCompression';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import { CategoryTypeahead } from '../common/CategoryTypeahead';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    transaction?: Transaction | null;
    defaultType?: 'income' | 'expense';
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    transaction,
    defaultType = 'expense',
}) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [formData, setFormData] = useState<TransactionFormData>({
        transaction_date: new Date().toISOString().split('T')[0],
        type: defaultType,
        category: '',
        description: '',
        amount: 0,
        voucher: null,
        remark: '',
    });

    // Load existing transaction data for editing OR reset for new transaction
    useEffect(() => {
        if (!isOpen) return; // Don't reset if modal is closed

        if (transaction) {
            setFormData({
                transaction_date: transaction.transaction_date,
                type: transaction.type,
                category: transaction.category,
                description: transaction.description,
                amount: transaction.amount,
                voucher: null,
                remark: transaction.remark || '',
            });
            if (transaction.voucher_url) {
                setImagePreview(transaction.voucher_url);
            }
        } else {
            // Reset form for new transaction
            setFormData({
                transaction_date: new Date().toISOString().split('T')[0],
                type: defaultType,
                category: '',
                description: '',
                amount: 0,
                voucher: null,
                remark: '',
            });
            setImagePreview(null);
        }
    }, [transaction, defaultType, isOpen]);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleTypeChange = (type: 'income' | 'expense') => {
        setFormData((prev) => ({ ...prev, type, category: '' }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData((prev) => ({ ...prev, voucher: file }));
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error('You must be logged in');
            return;
        }

        // Validation
        if (!formData.category || !formData.description || formData.amount <= 0) {
            toast.error('Please fill in all required fields');
            return;
        }

        setLoading(true);

        try {
            let voucherUrl = transaction?.voucher_url || null;

            // Upload new image if provided
            if (formData.voucher) {
                setUploadingImage(true);

                // Delete old image if exists and we're updating
                if (transaction?.voucher_url) {
                    try {
                        // Extract file path from Supabase public URL
                        // URL format: https://xxx.supabase.co/storage/v1/object/public/vouchers/userId/timestamp.ext
                        const oldUrl = transaction.voucher_url;
                        console.log('Full URL:', oldUrl);

                        const match = oldUrl.match(/\/public\/vouchers\/(.+)$/);
                        console.log('Regex match result:', match);

                        if (match && match[1]) {
                            const filePath = match[1];
                            console.log('Attempting to delete file:', filePath);

                            const { data, error: deleteError } = await supabase.storage
                                .from('vouchers')
                                .remove([filePath]);

                            console.log('Delete response - data:', data, 'error:', deleteError);

                            if (deleteError) {
                                console.error('Delete error:', deleteError);
                                toast.error(`Failed to delete old image: ${deleteError.message}`);
                            } else {
                                console.log('Old image deleted successfully');
                            }
                        } else {
                            console.error('Could not extract file path from URL:', oldUrl);
                        }
                    } catch (deleteError) {
                        console.error('Error deleting old image:', deleteError);
                        // Continue even if delete fails
                    }
                }

                voucherUrl = await uploadVoucher(formData.voucher, user.id);
                setUploadingImage(false);
            }

            const transactionData = {
                user_id: user.id,
                transaction_date: formData.transaction_date,
                type: formData.type,
                category: formData.category,
                description: formData.description,
                amount: parseFloat(formData.amount.toString()),
                voucher_url: voucherUrl,
                remark: formData.remark || null,
            };

            if (transaction) {
                // Update existing transaction
                const { error } = await supabase
                    .from('transactions')
                    .update(transactionData)
                    .eq('id', transaction.id);

                if (error) throw error;
                toast.success('Transaction updated successfully!');
            } else {
                // Create new transaction
                const { error } = await supabase
                    .from('transactions')
                    .insert([transactionData]);

                if (error) throw error;
                toast.success('Transaction added successfully!');
            }

            onSuccess();
            onClose();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to save transaction';
            toast.error(errorMessage);
        } finally {
            setLoading(false);
            setUploadingImage(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <div
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto animate-scale-in"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            {transaction ? 'Edit Transaction' : 'Add Transaction'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <X className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Type Selection (Radio Buttons) */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Type <span className="text-red-500">*</span>
                            </label>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('income')}
                                    className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-all ${formData.type === 'income'
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-green-300'
                                        }`}
                                >
                                    Income
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('expense')}
                                    className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-all ${formData.type === 'expense'
                                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-red-300'
                                        }`}
                                >
                                    Expense
                                </button>
                            </div>
                        </div>

                        {/* Date */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Date <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="date"
                                    name="transaction_date"
                                    value={formData.transaction_date}
                                    onChange={handleInputChange}
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>
                        </div>

                        {/* Category (Typeahead) */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <CategoryTypeahead
                                value={formData.category}
                                onChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                                placeholder="e.g., Food, Transport, Salary"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Brief description"
                                    required
                                />
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Amount <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="0.01"
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                        </div>

                        {/* Voucher Upload */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Voucher (Optional)
                            </label>
                            <div className="space-y-3">
                                {imagePreview && (
                                    <div className="relative inline-block">
                                        <img
                                            src={imagePreview}
                                            alt="Voucher preview"
                                            className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300 dark:border-gray-600"
                                        />
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                // If it's an existing image (from transaction), delete from storage
                                                if (transaction?.voucher_url && imagePreview === transaction.voucher_url) {
                                                    try {
                                                        const oldUrl = transaction.voucher_url;
                                                        const match = oldUrl.match(/\/public\/vouchers\/(.+)$/);
                                                        if (match && match[1]) {
                                                            const filePath = match[1];
                                                            console.log('Deleting image:', filePath);
                                                            const { error: deleteError } = await supabase.storage
                                                                .from('vouchers')
                                                                .remove([filePath]);
                                                            if (deleteError) {
                                                                console.error('Delete error:', deleteError);
                                                            } else {
                                                                console.log('Image deleted successfully');
                                                            }
                                                        }
                                                    } catch (deleteError) {
                                                        console.error('Error deleting image:', deleteError);
                                                    }
                                                }
                                                setImagePreview(null);
                                                setFormData((prev) => ({ ...prev, voucher: null }));
                                            }}
                                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer transition-colors">
                                    <Upload className="w-5 h-5 text-gray-400" />
                                    <span className="text-gray-700 dark:text-gray-300">
                                        {imagePreview ? 'Change Image' : 'Upload Image'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Max 1MB, will be compressed automatically
                                </p>
                            </div>
                        </div>

                        {/* Remark */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Remark (Optional)
                            </label>
                            <textarea
                                name="remark"
                                value={formData.remark}
                                onChange={handleInputChange}
                                rows={3}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                placeholder="Additional notes..."
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || uploadingImage}
                                className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        {uploadingImage ? 'Uploading...' : 'Saving...'}
                                    </span>
                                ) : (
                                    <span>{transaction ? 'Update' : 'Add'} Transaction</span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};
