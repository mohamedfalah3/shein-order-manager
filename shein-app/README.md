# SHEIN Order Manager

A modern, full-stack web application for managing Shein customer orders with automatic USD to IQD currency conversion, profit tracking, and a beautiful SaaS-style dashboard.

## Tech Stack

- **Frontend:** React 19 + Vite
- **Styling:** Tailwind CSS 3
- **Backend:** Supabase (PostgreSQL + Auth)
- **Hosting:** Vercel
- **Icons:** Lucide React
- **Dates:** date-fns
- **Notifications:** react-hot-toast

## Features

- Dashboard with animated stat cards (total orders, revenue, profit)
- Order Management with full CRUD operations
- Auto Currency Conversion (1 USD = 1,350 IQD)
- Profit Tracking (sell price - cost price)
- Status Workflow (pending → paid → ordered → arrived → delivered)
- Batch Updates (add tracking number + change status for multiple orders)
- Filters and Search (by name, phone, status, date range)
- Authentication (Supabase email + password)
- Dark/Light Mode toggle
- Fully Responsive design
- Row Level Security (only authenticated users can access data)

---

## Setup Instructions

### 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Go to **SQL Editor** in your Supabase dashboard.
3. Copy the contents of `supabase/schema.sql` and run it.
4. Go to **Settings → API** and copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key**

### 2. Environment Variables

Create a `.env` file in the project root (or edit the existing one):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Create First User

1. In your Supabase dashboard, go to **Authentication → Users**.
2. Click **Add user** → **Create new user**.
3. Enter your email and password.
4. Or simply use the Sign Up form in the app.

### 4. Local Development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Deploy to Vercel

### Option A: Via Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option B: Via GitHub

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and import the repository.
3. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

### Build Settings (auto-detected by Vercel)

- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## Project Structure

```
src/
├── components/
│   ├── dashboard/
│   │   └── StatCards.jsx
│   ├── layout/
│   │   ├── AppLayout.jsx
│   │   ├── Sidebar.jsx
│   │   └── Topbar.jsx
│   ├── orders/
│   │   ├── BatchUpdateModal.jsx
│   │   ├── OrderFilters.jsx
│   │   ├── OrderFormModal.jsx
│   │   ├── OrderTable.jsx
│   │   └── StatusChangeModal.jsx
│   └── ui/
│       ├── EmptyState.jsx
│       ├── LoadingSpinner.jsx
│       ├── Modal.jsx
│       └── StatusBadge.jsx
├── hooks/
│   ├── useAuth.jsx
│   ├── useOrders.js
│   └── useTheme.jsx
├── lib/
│   ├── constants.js
│   └── supabase.js
├── pages/
│   ├── DashboardPage.jsx
│   ├── LoginPage.jsx
│   └── OrdersPage.jsx
├── App.jsx
├── index.css
└── main.jsx
```

## Exchange Rate

Fixed rate used throughout the system:

| USD     | IQD        |
|---------|------------|
| 1 USD   | 1,350 IQD  |
| 10 USD  | 13,500 IQD |
| 100 USD | 135,000 IQD|

---

## License

Private project. All rights reserved.
