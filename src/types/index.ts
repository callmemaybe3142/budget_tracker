import type { User } from '@supabase/supabase-js';

export interface Transaction {
    id: number;
    user_id: string;
    transaction_date: string;
    type: 'income' | 'expense';
    category: string;
    description: string;
    amount: number;
    voucher_url?: string;
    remark?: string;
    created_at: string;
}

export interface TransactionFormData {
    transaction_date: string;
    type: 'income' | 'expense';
    category: string;
    description: string;
    amount: number;
    voucher?: File | null;
    remark?: string;
}

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

export interface ThemeContextType {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
}

export interface TransactionFilters {
    category?: string;
    startDate?: string;
    endDate?: string;
}

export interface SummaryStats {
    totalBalance: number;
    totalIncome: number;
    totalExpense: number;
}
