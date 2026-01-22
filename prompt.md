Act as an expert Senior Frontend Developer and UI/UX Designer. 
I want to build a "Mobile-First Personal Expense Tracker" web application.

### Tech Stack
- Framework: React (Vite)
- Styling: Tailwind CSS
- Icons: Lucide React
- Backend/DB: Supabase (PostgreSQL, Auth, Storage)
- State Management: Context API (keep it simple).
- Charts: Recharts (for simple analytics).

### Core Features
1. **Authentication:**
   - Email/Password login using Supabase Auth.
   - Protected routes (redirect to login if not authenticated).
   - Strict Row Level Security (RLS) is already enabled on DB (User can only see their own data).

2. **Theme:**
   - Support Light Mode and Dark Mode (system default initially, with a toggle switch).

3. **Transactions (CRUD):**
   - Users can Create, Read, Update, and Delete transactions.
   - **Fields:**
     - Date (DatePicker)
     - Type (Radio/Select: 'income' vs 'expense')
     - Category - typeahead dropdown field that fetches categories from DB for this user's previous inputs.
     - Description (Text input)
     - Amount (Number input)
     - Voucher (File Input - Upload image to Supabase Storage 'vouchers' bucket and save URL to DB)
     - Remark (Text area)

4. **Dashboard & Analysis:**
   - Show "Total Balance", "Total Income", and "Total Expense" cards at the top.
   - Allow filtering by Date Range (e.g., This Month, Last Month, Custom Range).
   - Show a list of transactions below the summary cards.
   - (Optional) A simple Pie chart showing Expense distribution by Category.

5. Build the "Add Transaction" form with Image Upload logic:
   - Use the `browser-image-compression` library to compress images BEFORE uploading.
   - Configuration: Max size 1MB, Max width/height 1920px.
   - Upload the compressed file to Supabase Storage 'vouchers' bucket.
   - Save the public URL to the DB.


### Database Schema (Already created)
Table: `transactions`
Columns: id, user_id, transaction_date, type, category, description, amount, voucher_url, remark, created_at.

### Design Requirements
- **Mobile-First:** The UI must look perfect on mobile screens (responsive).
- **Clean:** Use whitespace effectively, clear typography, and subtle shadows.
- **UX:** When adding a new transaction, use a Dialog/Modal or a Drawer to keep context.

### Step-by-Step Instructions
1. I have setup react, tailwindcss, react-router, and required libraries and check inside @package.json file.
2. Create a Supabase client helper (`supabaseClient.js`) using environment variables.
3. Implement the Auth Context provider for managing user sessions and create login, signup page - redirect to login page if the user is not authenticated.
4. Create the Dashboard layout with the Light/Dark mode toggle.
5. Build the "Add Transaction" form with Image Upload logic (upload to bucket -> get public URL -> insert to DB).
6. Build the Dashboard view with Transaction List with separate tabs for Income and Expense. Also show summary cards for Total Income, Total Expense, and Total Balance as a separate tab. 
- Two main tabs - Transaction and Summary
- In Transaction - Income and Expense tabs <user can also edit and delete transactions and show toasts before operation>
- show global toasts for notifications and loading states with loading spinner or loading skeletons if needed.
7. Implement the Date Range filter logic to recalculate totals dynamically.

Please start by scaffolding the project and providing the code for the Supabase Client and Auth configuration.

