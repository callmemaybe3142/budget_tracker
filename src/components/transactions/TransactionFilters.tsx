import React from 'react';
import { Filter, X } from 'lucide-react';
import type { TransactionFilters } from '../../types';

interface TransactionFiltersProps {
    filters: TransactionFilters;
    onFilterChange: (filters: TransactionFilters) => void;
    categories: string[];
}

export const TransactionFiltersBar: React.FC<TransactionFiltersProps> = ({
    filters,
    onFilterChange,
    categories,
}) => {
    const handleCategoryChange = (category: string) => {
        onFilterChange({ ...filters, category: category || undefined });
    };

    const handleStartDateChange = (date: string) => {
        onFilterChange({ ...filters, startDate: date || undefined });
    };

    const handleEndDateChange = (date: string) => {
        onFilterChange({ ...filters, endDate: date || undefined });
    };

    const clearFilters = () => {
        onFilterChange({});
    };

    const hasActiveFilters = filters.category || filters.startDate || filters.endDate;

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-3">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
                {hasActiveFilters && (
                    <button
                        onClick={clearFilters}
                        className="ml-auto text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                        <X className="w-4 h-4" />
                        Clear All
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Category
                    </label>
                    <select
                        value={filters.category || ''}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Start Date Filter */}
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        From Date
                    </label>
                    <input
                        type="date"
                        value={filters.startDate || ''}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                    />
                </div>

                {/* End Date Filter */}
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        To Date
                    </label>
                    <input
                        type="date"
                        value={filters.endDate || ''}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                    />
                </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {filters.category && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-sm">
                            Category: {filters.category}
                            <button
                                onClick={() => handleCategoryChange('')}
                                className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </span>
                    )}
                    {filters.startDate && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
                            From: {filters.startDate}
                            <button
                                onClick={() => handleStartDateChange('')}
                                className="hover:bg-green-200 dark:hover:bg-green-800 rounded-full p-0.5"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </span>
                    )}
                    {filters.endDate && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-sm">
                            To: {filters.endDate}
                            <button
                                onClick={() => handleEndDateChange('')}
                                className="hover:bg-purple-200 dark:hover:bg-purple-800 rounded-full p-0.5"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};
