import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Tag, ChevronDown, X } from 'lucide-react';
import { supabase } from '../../config/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

interface CategoryTypeaheadProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
}

export const CategoryTypeahead: React.FC<CategoryTypeaheadProps> = ({
    value,
    onChange,
    placeholder = 'e.g., Food, Transport, Salary',
    required = false,
}) => {
    const { user } = useAuth();
    const [categories, setCategories] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fetch ALL user's categories from database (both income and expense) - only once on mount
    useEffect(() => {
        const fetchCategories = async () => {
            if (!user) return;

            const { data, error } = await supabase
                .from('transactions')
                .select('category')
                .eq('user_id', user.id);

            if (!error && data) {
                const uniqueCategories = [...new Set(data.map((t) => t.category))].sort();
                setCategories(uniqueCategories);
            }
        };

        fetchCategories();
    }, [user]); // Only depends on user, fetches once

    // Filter categories based on input using useMemo
    const filteredCategories = useMemo(() => {
        if (!value) {
            return categories;
        }
        return categories.filter((cat) =>
            cat.toLowerCase().includes(value.toLowerCase())
        );
    }, [value, categories]);

    // Reset highlighted index when filtered categories change
    useEffect(() => {
        setHighlightedIndex(-1);
    }, [filteredCategories]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value);
        setIsOpen(true);
    };

    const handleSelectCategory = (category: string) => {
        onChange(category);
        setIsOpen(false);
        inputRef.current?.blur();
    };

    const handleClear = () => {
        onChange('');
        inputRef.current?.focus();
        setIsOpen(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen) {
            if (e.key === 'ArrowDown' || e.key === 'Enter') {
                setIsOpen(true);
                e.preventDefault();
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex((prev) =>
                    prev < filteredCategories.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && highlightedIndex < filteredCategories.length) {
                    handleSelectCategory(filteredCategories[highlightedIndex]);
                } else if (value) {
                    setIsOpen(false);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                inputRef.current?.blur();
                break;
            case 'Tab':
                setIsOpen(false);
                break;
        }
    };

    // Scroll highlighted item into view
    useEffect(() => {
        if (highlightedIndex >= 0 && dropdownRef.current) {
            const highlightedElement = dropdownRef.current.children[highlightedIndex] as HTMLElement;
            if (highlightedElement) {
                highlightedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
    }, [highlightedIndex]);

    return (
        <div className="relative">
            <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={handleInputChange}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    className="w-full pl-10 pr-20 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder={placeholder}
                    required={required}
                    autoComplete="off"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {value && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                            tabIndex={-1}
                        >
                            <X className="w-4 h-4 text-gray-400" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                        tabIndex={-1}
                    >
                        <ChevronDown
                            className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''
                                }`}
                        />
                    </button>
                </div>
            </div>

            {/* Dropdown */}
            {isOpen && filteredCategories.length > 0 && (
                <div
                    ref={dropdownRef}
                    className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl max-h-60 overflow-y-auto"
                >
                    {filteredCategories.map((category, index) => (
                        <button
                            key={category}
                            type="button"
                            onClick={() => handleSelectCategory(category)}
                            className={`w-full px-4 py-2.5 text-left transition-colors ${index === highlightedIndex
                                ? 'bg-blue-500 text-white'
                                : 'text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600'
                                }`}
                            onMouseEnter={() => setHighlightedIndex(index)}
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-lg">
                                    {getCategoryIcon(category)}
                                </span>
                                <span className="font-medium">{category}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* No results message */}
            {isOpen && value && filteredCategories.length === 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl p-4 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        No matching categories. Press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded text-xs">Enter</kbd> to create "{value}"
                    </p>
                </div>
            )}
        </div>
    );
};

// Category icon helper (same as TransactionCard)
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
