# 💰 Personal Expense Tracker

A beautiful, mobile-first expense tracking application built with React, TypeScript, Tailwind CSS, and Supabase.

## ✨ Features

- 🔐 **Authentication**: Secure email/password login with Supabase Auth
- 🌓 **Dark Mode**: System-aware theme with manual toggle
- 📱 **Responsive Design**: Mobile-first with admin dashboard layout
- 💳 **Transaction Management**: Full CRUD operations for income and expenses
- 📊 **Analytics**: Visual summaries with charts and statistics
- 🖼️ **Image Upload**: Compressed voucher uploads to Supabase Storage
- 🔒 **Row Level Security**: Multi-user support with strict data isolation

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **State**: Context API
- **Charts**: Recharts
- **Routing**: React Router DOM v7
- **Image Processing**: browser-image-compression

## 📋 Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

## 🚀 Setup Instructions

### 1. Clone and Install

```bash
cd budget_tracker
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `schema_supabase.sql` in your Supabase SQL Editor
3. Copy your project URL and anon key

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── config/
│   └── supabaseClient.ts       # Supabase client configuration
├── contexts/
│   ├── AuthContext.tsx          # Authentication state management
│   └── ThemeContext.tsx         # Theme state management
├── components/
│   ├── layout/
│   │   ├── Layout.tsx           # Main layout wrapper
│   │   ├── Sidebar.tsx          # Desktop sidebar
│   │   ├── MobileDrawer.tsx     # Mobile slide-over drawer
│   │   └── ThemeToggle.tsx      # Dark mode toggle
│   └── auth/
│       ├── ProtectedRoute.tsx   # Route protection wrapper
│       └── Login.tsx            # Login page
├── pages/
│   ├── Transactions.tsx         # Transactions management
│   └── Summary.tsx              # Analytics dashboard
├── types/
│   └── index.ts                 # TypeScript type definitions
├── utils/
│   └── imageCompression.ts      # Image processing utilities
├── App.tsx                      # Main app component
├── main.tsx                     # Entry point
└── index.css                    # Global styles
```

## 🎨 Design Features

- **Premium Aesthetics**: Gradient backgrounds, smooth animations, glassmorphism
- **Modern Typography**: Inter font family
- **Responsive Layout**: Mobile drawer + desktop sidebar
- **Smooth Transitions**: Custom animations and micro-interactions
- **Accessible**: Proper focus states and ARIA labels

## 🔐 Authentication

The app uses Supabase Auth with email/password. To create users:

1. Go to your Supabase Dashboard → Authentication → Users
2. Click "Add User" and create accounts
3. Users can then log in with their credentials

## 📊 Database Schema

The `transactions` table includes:
- `id`: Auto-incrementing primary key
- `user_id`: Foreign key to auth.users
- `transaction_date`: Date of transaction
- `type`: 'income' or 'expense'
- `category`: Transaction category
- `description`: Transaction description
- `amount`: Transaction amount (decimal)
- `voucher_url`: URL to uploaded image
- `remark`: Additional notes
- `created_at`: Timestamp

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Authenticated uploads to storage
- Public read access for vouchers

## 📝 Next Steps

The foundation is complete! Next, implement:

1. **Transaction CRUD**: Build the transaction modal with form validation
2. **Transaction List**: Create the card-based list view with filters
3. **Summary Page**: Add charts and statistics
4. **Loading States**: Implement skeletons for better UX

## 🤝 Contributing

This is a personal project. Feel free to fork and customize!

## 📄 License

MIT License - feel free to use this project as you wish.
