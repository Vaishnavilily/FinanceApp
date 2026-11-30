# FinFlow — Unified Financial Management Platform

> **One platform, two tailored experiences.**
> FinFlow is a full-stack web application with two portals: a **Personal Finance** dashboard for individuals (budgets, goals, expense tracking) and an **Accounting** dashboard for small and medium enterprises (invoices, bills, ledger, reports).

**Live demo:** https://finance-app-seven-liart.vercel.app/

---

## Table of Contents

1. [Overview](#1-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [System Architecture](#4-system-architecture)
5. [Project Structure](#5-project-structure)
6. [Getting Started (Local Setup)](#6-getting-started-local-setup)
7. [Environment Variables](#7-environment-variables)
8. [Database Design](#8-database-design)
9. [Authentication & Security](#9-authentication--security)
10. [API Reference](#10-api-reference)
11. [Frontend Guide](#11-frontend-guide)
12. [Demo Data & Seeding](#12-demo-data--seeding)
13. [Deployment (Vercel + MongoDB Atlas)](#13-deployment-vercel--mongodb-atlas)
14. [Troubleshooting](#14-troubleshooting)
15. [Known Limitations](#15-known-limitations)
16. [Future Enhancements](#16-future-enhancements)
17. [Utility Scripts](#17-utility-scripts)

---

## 1. Overview

Most finance tools target either individuals or businesses. FinFlow brings both into one codebase. At sign-in the user chooses a portal, and each portal has its own navigation, pages and data.

| Portal | Audience | Purpose |
|---|---|---|
| **Finflow Individual** | Individuals | Track income and expenses, set budgets, follow savings goals, estimate tax, and get budget alerts. |
| **Finflow SME** | Small and medium businesses | Issue invoices and estimates, record bills, maintain customers and vendors, keep a double-entry ledger and chart of accounts, view reports, and list bank accounts. |

The app is a single **Next.js 14 (App Router)** project. The frontend pages and the backend REST API live in the same repository, and all data is stored in **MongoDB** through **Mongoose**.

---

## 2. Features

### 2.1 Common to both portals
- Email and password registration and login
- Separate sign-in cards for the SME and Individual portals
- Secure password hashing (bcrypt)
- Session management using a signed JWT stored in an **HttpOnly cookie** (7-day expiry)
- Dark and light theme toggle (choice remembered in the browser)
- Responsive sidebar-based dashboard layouts
- Per-user data isolation: every record is tied to the logged-in user's ID

### 2.2 Individual portal (`/dashboards/individual`)

| Page | What it does |
|---|---|
| **Dashboard** | Shows total balance, total income, total expenses and savings rate. Lists the 5 most recent transactions and progress of up to 3 goals. |
| **Transactions** | Add income or expense entries (description, amount, category, date) and view them, newest first. |
| **Budget Manager** | Create a spending limit per category. A progress bar compares actual expenses in that category against the limit, and highlights when it is exceeded. |
| **Goal Tracker** | Create savings goals (name, target amount, amount saved so far, target date) with a progress bar. |
| **Tax Planner** | Estimates tax liability from recorded income using a **flat 22%** illustrative rate. |
| **Cash Forecast** | Projects net savings over the next 6 months based on current income minus expenses. |
| **Scenario Planner** | "Large purchase simulator": enter a purchase amount and a number of months to see the monthly impact on your budget. |
| **Alerts** | Automatically warns when a category has used 80% or more of its budget, and flags categories that exceeded it. |
| **AI Assistant** | A chat interface running in **mock mode** (placeholder replies). It is ready to be connected to a real LLM API. |

### 2.3 SME portal (`/dashboards/sme`)

| Section | Page | What it does |
|---|---|---|
| Overview | **Dashboard** | Total invoiced, total unpaid bills, net cash flow (sum of asset account balances), total customers, and recent ledger activity. |
| Sales | **Invoices** | Create invoices (client, amount, due date) and list them with status (`pending`, `paid`, `overdue`). |
| Sales | **Customers** | Maintain a customer list (name, company, email). |
| Sales | **Estimates** | Create quotes with an expiry date and status (`pending`, `accepted`, `rejected`). |
| Purchases | **Bills** | Record bills from vendors with status (`unpaid`, `paid`). |
| Purchases | **Vendors** | Maintain a vendor list (name, email, company type). |
| Accounting | **Transactions** | A double-entry ledger: each line has a date, description, account, debit and credit. |
| Accounting | **Chart of Accounts** | Account code, name, type (Asset, Liability, Equity, Revenue, Expense) and balance. |
| Reports | **Standard Reports** | Chart.js bar chart of income (invoices) versus expenses (bills). |
| Banking | **Connect Accounts** | Add and list bank accounts (institution, account name, last four digits, balance). Entries are manual, not a live bank integration. |

---

## 3. Tech Stack

| Layer | Technology | Version (from `package.json`) |
|---|---|---|
| Framework | Next.js (App Router) | 14.2.35 |
| UI library | React | ^18 |
| Database | MongoDB (Atlas in production) | – |
| ODM | Mongoose | ^9.4.1 |
| Auth | jsonwebtoken, bcryptjs, cookie | ^9.0.3, ^3.0.3, ^1.1.1 |
| Charts | Chart.js, react-chartjs-2 | ^4.5.1, ^5.3.1 |
| Icons | Font Awesome 6.4 (loaded from CDN in `app/layout.js`) | – |
| Styling | Global CSS (`globals.css`) with CSS variables, plus CSS Modules for the SME portal (`sme.module.css`) | – |
| Linting | ESLint with `eslint-config-next` | ^8 / 14.2.35 |
| Hosting | Vercel (app) and MongoDB Atlas (database) | – |

**Recommended Node.js version:** 20 or newer.

---

## 4. System Architecture

```mermaid
flowchart LR
    subgraph Browser
        A[Landing / Login page] --> B[Individual dashboard pages]
        A --> C[SME dashboard pages]
    end

    B -- "fetch('/api/...')<br/>(cookie sent automatically)" --> D
    C -- "fetch('/api/...')" --> D

    subgraph Vercel["Next.js on Vercel"]
        D[API Route Handlers<br/>app/api/**/route.js]
        D --> E[JWT verification<br/>reads HttpOnly cookie]
        D --> F[Mongoose models<br/>models/*.js]
    end

    F -- "MONGODB_URI" --> G[(MongoDB Atlas)]
```

### Request lifecycle

1. The user submits the login form on `/`. The page calls `POST /api/auth/login`.
2. The server checks the email and password, signs a JWT containing `{ userId, role }`, and stores it in an **HttpOnly** cookie named `token`.
3. The browser is redirected to `/dashboards/sme` or `/dashboards/individual`.
4. The dashboard layout calls `GET /api/auth/me`. If it fails, or the role does not match, the user is sent back to `/`.
5. Each page calls its API route (for example `/api/transactions`). The route reads the cookie, verifies the JWT, extracts `userId`, and queries MongoDB **only for that user's records**.

### Database connection caching (`lib/mongodb.js`)

Serverless functions start often, so the connection is cached on `global.mongoose`. Warm invocations reuse the existing connection instead of opening a new one on every request. The helper:
- reads `MONGODB_URI` (falls back to `localhost` only outside production),
- throws a clear error if the variable is missing in production,
- gives up after 8 seconds if the cluster is unreachable (`serverSelectionTimeoutMS`), instead of hanging.

---

## 5. Project Structure

```
FinanceApp/
├── app/
│   ├── layout.js                    # Root layout: fonts, Font Awesome, ThemeProvider, background
│   ├── page.js                      # Landing page with SME and Individual login/register cards
│   ├── globals.css                  # Global styles, light/dark theme CSS variables
│   ├── ThemeContext.js              # Dark/light theme context (saved in localStorage)
│   ├── favicon.ico
│   ├── fonts/                       # Geist font files
│   │
│   ├── api/                         # Backend REST API (Next.js Route Handlers)
│   │   ├── auth/
│   │   │   ├── login/route.js       # POST  – log in (auto-creates the 2 demo accounts)
│   │   │   ├── register/route.js    # POST  – create account
│   │   │   └── me/route.js          # GET   – current user from cookie
│   │   ├── transactions/route.js    # GET, POST  (individual)
│   │   ├── budgets/route.js         # GET, POST  (individual)
│   │   ├── goals/route.js           # GET, POST  (individual)
│   │   ├── invoices/route.js        # GET, POST  (SME)
│   │   ├── customers/route.js       # GET, POST  (SME)
│   │   ├── estimates/route.js       # GET, POST  (SME)
│   │   ├── bills/route.js           # GET, POST  (SME)
│   │   ├── vendors/route.js         # GET, POST  (SME)
│   │   ├── ledgers/route.js         # GET, POST  (SME)
│   │   ├── accounts/route.js        # GET, POST  (SME)
│   │   ├── banks/route.js           # GET, POST  (SME)
│   │   ├── seed/route.js            # GET – fills SME demo data for the logged-in user
│   │   └── seed-individual/route.js # GET – fills Individual demo data for the logged-in user
│   │
│   └── dashboards/
│       ├── individual/
│       │   ├── layout.js            # Sidebar, header, auth guard
│       │   ├── page.js              # Dashboard overview
│       │   ├── transactions/page.js
│       │   ├── budget/page.js
│       │   ├── goals/page.js
│       │   ├── tax/page.js
│       │   ├── forecast/page.js
│       │   ├── scenario/page.js
│       │   ├── alerts/page.js
│       │   └── assistant/page.js
│       └── sme/
│           ├── layout.js            # Sidebar, header, auth + role guard
│           ├── sme.module.css       # CSS Module for the SME portal
│           ├── page.js              # Business overview
│           ├── sales/{invoices,customers,estimates}/page.js
│           ├── purchases/{bills,vendors}/page.js
│           ├── accounting/{transactions,chart}/page.js
│           ├── reports/page.js
│           └── banking/page.js
│
├── lib/
│   └── mongodb.js                   # Cached Mongoose connection helper
│
├── models/                          # Mongoose schemas
│   ├── User.js          ├── Transaction.js   ├── Budget.js     ├── Goal.js
│   ├── Invoice.js       ├── Customer.js      ├── Estimate.js   ├── Bill.js
│   ├── Vendor.js        ├── Ledger.js        ├── Account.js    └── BankLink.js
│
├── seed_users.js                    # Optional local seeding script (reads MONGODB_URI)
├── replace.js                       # One-off dev script (see section 17)
├── test_api.js                      # Tiny registration smoke test (see section 17)
├── next.config.mjs
├── jsconfig.json                    # Path alias:  @/*  ->  project root
├── .eslintrc.json
├── .gitignore
└── package.json
```

The `@/` import alias (for example `import User from "@/models/User"`) points to the project root.

---

## 6. Getting Started (Local Setup)

### Prerequisites
- **Node.js 20+** and npm
- A **MongoDB** database: either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended) or a local MongoDB server

### Steps

```bash
# 1. Get the code
git clone <your-repository-url>
cd FinanceApp

# 2. Install dependencies
npm install

# 3. Create your local environment file (see section 7)
#    Create a file named .env.local in the project root with:
#      MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/finflow?retryWrites=true&w=majority
#      JWT_SECRET=put-a-long-random-string-here

# 4. Start the development server
npm run dev
```

Open **http://localhost:3000**.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create an optimized production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

### First login
Use the **Individual** card with `individual@finflow.com` or the **SME** card with `sme@finflow.com`. These two demo accounts are created automatically on first login (see [section 9](#9-authentication--security)). Then load demo data as described in [section 12](#12-demo-data--seeding).

---

## 7. Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | **Yes** (production) | MongoDB connection string. In development it defaults to `mongodb://localhost:27017/finflow` if not set. |
| `JWT_SECRET` | Strongly recommended | Secret used to sign login tokens. If missing, the code falls back to a hardcoded placeholder (`fallback_secret_key`), which is **not safe for real use**. |

### Where to set them
- **Locally:** in `.env.local` in the project root. This file is ignored by Git (`.env*.local` is in `.gitignore`).
- **On Vercel:** Project → **Settings → Environment Variables**. After adding or changing a variable you must **redeploy**, because existing deployments do not pick up changes.

### Connection string format

```
mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
```

- Replace `<password>` with the real password (without the angle brackets).
- If the password contains special characters (`@ : / # ?`), URL-encode them (for example `@` becomes `%40`).
- Put the database name (for example `finflow`) before the `?`.

> **Never commit a real connection string or password to Git.** Keep them only in environment variables.

---

## 8. Database Design

The database is MongoDB, accessed with Mongoose. Every collection except `User` has a `userId` field referencing the owner, and all queries filter by it. All schemas use Mongoose `timestamps` (`createdAt`, `updatedAt`).

### 8.1 Entity relationships

```mermaid
erDiagram
    USER ||--o{ TRANSACTION : owns
    USER ||--o{ BUDGET : owns
    USER ||--o{ GOAL : owns
    USER ||--o{ INVOICE : owns
    USER ||--o{ CUSTOMER : owns
    USER ||--o{ ESTIMATE : owns
    USER ||--o{ BILL : owns
    USER ||--o{ VENDOR : owns
    USER ||--o{ LEDGER : owns
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ BANKLINK : owns
```

### 8.2 Collections

**User**

| Field | Type | Notes |
|---|---|---|
| `name` | String | required |
| `email` | String | required, **unique** |
| `password` | String | required, bcrypt hash |
| `role` | String | `individual` (default) or `sme` |

**Individual portal**

| Collection | Fields |
|---|---|
| **Transaction** | `description` (String, req), `amount` (Number, req), `type` (`income` / `expense`, req), `category` (String, req), `date` (Date, default now) |
| **Budget** | `category` (String, req), `limitAmount` (Number, req) |
| **Goal** | `name` (String, req), `targetAmount` (Number, req), `currentAmount` (Number, default 0), `deadline` (Date, req) |

**SME portal**

| Collection | Fields |
|---|---|
| **Invoice** | `clientName` (req), `amount` (req), `status` (`pending` default / `paid` / `overdue`), `dueDate` (req) |
| **Customer** | `name` (req), `email`, `company` |
| **Estimate** | `clientName` (req), `amount` (req), `status` (`pending` default / `accepted` / `rejected`), `expirationDate` (req) |
| **Bill** | `vendorName` (req), `amount` (req), `status` (`unpaid` default / `paid`), `dueDate` (req) |
| **Vendor** | `name` (req), `contactEmail`, `companyType` |
| **Ledger** | `date` (req), `description` (req), `account` (String, req), `debit` (default 0), `credit` (default 0) |
| **Account** | `code` (req), `name` (req), `type` (`Asset` / `Liability` / `Equity` / `Revenue` / `Expense`, req), `balance` (default 0) |
| **BankLink** | `institutionName` (req), `accountName` (req), `lastFour` (req), `balance` (req) |

Collections and indexes are created automatically by Mongoose the first time data is written. You do not need to create them manually in Atlas.

---

## 9. Authentication & Security

### 9.1 How login works
1. `POST /api/auth/login` receives `{ email, password, role }`.
2. The user is looked up by email. The role must match the portal they are signing in to (otherwise `403 Not authorized for <role> portal`).
3. The password is checked with `bcrypt.compare`.
4. A JWT `{ userId, role }` is signed with `JWT_SECRET`, valid for **7 days**.
5. The token is stored in a cookie named `token` with these flags:
   - `httpOnly: true`: JavaScript in the browser cannot read it
   - `secure: true` in production (HTTPS only)
   - `path: "/"`, `maxAge` of 7 days

### 9.2 Demo accounts auto-creation
In `/api/auth/login`, if someone logs in with `individual@finflow.com` or `sme@finflow.com` and that account does not exist yet, it is **created on the spot** using the password that was typed. This lets a fresh database be used immediately. **The password you type on that first login becomes the account's password.** (Accounts created by `seed_users.js` use `Demo@1234`.)

### 9.3 Route protection
- **API routes:** each route has a small helper that reads the `token` cookie and verifies it with `jwt.verify`. Without a valid token the API returns `401 Unauthorized`.
- **Pages:** the dashboard layouts call `/api/auth/me` on load and redirect to `/` if it fails. The SME layout also checks that `role === "sme"`.
- **Data isolation:** queries always include `{ userId }`, so users only see their own records.

### 9.4 Security notes
- Set a strong `JWT_SECRET` in production.
- Never commit database credentials. If a credential was ever committed, treat it as exposed and rotate it.
- Delete the `app/api/seed` and `app/api/seed-individual` folders once demo data is loaded (they let any logged-in user reset their own data).
- In MongoDB Atlas, Vercel needs network access from anywhere (`0.0.0.0/0`), because it has no fixed IP. Protect the cluster with a strong database user password.

---

## 10. API Reference

All endpoints return JSON. All endpoints except `login` and `register` require the `token` cookie and respond `401` if it is missing or invalid. Errors use the shape `{ "error": "message" }`.

### 10.1 Authentication

| Method | Endpoint | Body | Success response |
|---|---|---|---|
| `POST` | `/api/auth/register` | `{ name, email, password, role }` | `201` `{ success: true, role }` and sets cookie. `409` if the email already exists. |
| `POST` | `/api/auth/login` | `{ email, password, role }` | `200` `{ success: true, role }` and sets cookie. `401` invalid credentials, `403` wrong portal. |
| `GET` | `/api/auth/me` | – | `200` `{ user }` (password excluded). `401` / `404` otherwise. |

`role` is `"individual"` or `"sme"`.

### 10.2 Individual portal

| Method | Endpoint | Body (POST) | Response |
|---|---|---|---|
| `GET` | `/api/transactions` | – | `{ transactions }` sorted by date, newest first |
| `POST` | `/api/transactions` | `{ description, amount, type, category, date? }` | `201` `{ transaction }` |
| `GET` | `/api/budgets` | – | `{ budgets }` |
| `POST` | `/api/budgets` | `{ category, limitAmount }` | `201` `{ budget }` |
| `GET` | `/api/goals` | – | `{ goals }` |
| `POST` | `/api/goals` | `{ name, targetAmount, currentAmount?, deadline }` | `201` `{ goal }` |

### 10.3 SME portal

| Method | Endpoint | Body (POST) | Response key |
|---|---|---|---|
| `GET` / `POST` | `/api/invoices` | `{ clientName, amount, dueDate }` | `invoices` / `invoice` (sorted by due date) |
| `GET` / `POST` | `/api/customers` | `{ name, email?, company? }` | `customers` / `customer` |
| `GET` / `POST` | `/api/estimates` | `{ clientName, amount, expirationDate }` | `estimates` / `estimate` |
| `GET` / `POST` | `/api/bills` | `{ vendorName, amount, dueDate }` | `bills` / `bill` |
| `GET` / `POST` | `/api/vendors` | `{ name, contactEmail?, companyType? }` | `vendors` / `vendor` |
| `GET` / `POST` | `/api/ledgers` | `{ date, description, account, debit, credit }` | `ledgers` / `ledger` |
| `GET` / `POST` | `/api/accounts` | `{ code, name, type, balance }` | `accounts` / `account` |
| `GET` / `POST` | `/api/banks` | `{ institutionName, accountName, lastFour, balance }` | `banks` / `bank` |

> The response key names above follow the pattern used by the pages (for example `data.invoices`). Check the individual `route.js` files if you need exact field handling for a specific endpoint.

### 10.4 Demo data helpers

| Method | Endpoint | Effect |
|---|---|---|
| `GET` | `/api/seed` | Deletes and recreates SME demo data for the **logged-in** user: 5 customers, 5 bills, 5 invoices, 3 estimates, 3 vendors, 4 ledger lines, 5 accounts, 2 bank accounts. |
| `GET` | `/api/seed-individual` | Deletes and recreates Individual demo data for the **logged-in** user: 11 transactions, 3 budgets, 2 goals. |

### 10.5 Example (cURL)

```bash
# Log in and store the cookie
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"individual@finflow.com","password":"YourPassword","role":"individual"}'

# Create a transaction using that cookie
curl -b cookies.txt -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"description":"Coffee","amount":4.5,"type":"expense","category":"Food & Groceries"}'

# List transactions
curl -b cookies.txt http://localhost:3000/api/transactions
```

---

## 11. Frontend Guide

### 11.1 Rendering approach
All dashboard pages are **Client Components** (`"use client"`). They load data in `useEffect` with `fetch("/api/...")` and keep it in React state. The API route handlers run on the server.

### 11.2 Landing page (`app/page.js`)
- Two cards, **Finflow SME** and **Finflow Individual**, each with its own email and password fields.
- A toggle switches both cards between **Sign in** and **Create account** mode. Registration additionally asks for a name (company name for SME).
- On success, the browser navigates to the matching dashboard. On failure, the error message is shown on the page.

### 11.3 Layouts
- `dashboards/individual/layout.js` and `dashboards/sme/layout.js` render the sidebar navigation, the top header (theme toggle, user info, sign-out) and the authentication guard.
- The active sidebar link is highlighted using `usePathname()`.

### 11.4 Theming
- `ThemeContext.js` stores the theme (`dark` default, or `light`) and saves it in `localStorage` under the key `finflow_theme`.
- The theme is applied by setting `data-theme` on `<body>`.
- `globals.css` defines colors as CSS variables (for example `--text-primary`, `--glass-border`, `--primary-teal`, `--primary-indigo`, `--success`, `--danger`) for both themes, so components automatically follow the active theme.

### 11.5 Calculations done in the browser

| Feature | Formula |
|---|---|
| Total balance | sum(income) − sum(expenses) |
| Savings rate | `(income − expenses) / income × 100`, rounded; `0` if no income |
| Budget usage | sum(expenses in category, case-insensitive match) ÷ `limitAmount` |
| Alert thresholds | warning at ≥ 80% of the limit, danger above 100% |
| Goal progress | `currentAmount ÷ targetAmount × 100`, capped at 100% |
| Estimated tax | `total income × 0.22` |
| 6-month forecast | `(income − expenses) × 6` |
| Scenario monthly impact | `purchaseAmount ÷ months` |
| SME Total Invoiced | sum of all invoice amounts |
| SME Unpaid Bills | sum of bills where `status === "unpaid"` |
| SME Net Cash Flow | sum of `balance` for accounts of type `Asset` |

---

## 12. Demo Data & Seeding

A fresh database is empty. Each demo account's data is separate, so it must be seeded while logged in as that account.

### Option A: In-app seed URLs (recommended, no local setup)

| Account | Steps |
|---|---|
| **SME** | Log in as `sme@finflow.com`, then in the same browser open `/api/seed`. |
| **Individual** | Log in as `individual@finflow.com`, then in the same browser open `/api/seed-individual`. |

Each URL returns a JSON `success` message. Refresh the dashboard afterwards. Visiting a seed URL again **wipes that user's data and recreates the sample set**.

### Option B: Local script

```bash
MONGODB_URI="mongodb+srv://..." node seed_users.js
```

This creates both demo accounts with the password `Demo@1234` and fills in sample data for both. The script uses ES-module `import` syntax, so it needs a recent Node.js version. If it fails with a module error, use Option A.

### Does the data persist?
Yes. It is stored in MongoDB Atlas, not in Vercel. Redeploying the app, pushing new code or closing the browser does not remove it. It is lost only if the cluster is deleted, the connection string is pointed at a different cluster, or a seed URL is visited again.

> **Before final submission:** delete `app/api/seed/` and `app/api/seed-individual/` and redeploy, so nobody can reset the demo data.

---

## 13. Deployment (Vercel + MongoDB Atlas)

### 13.1 MongoDB Atlas
1. Create a free **M0** cluster.
2. **Database Access:** create a database user with a password (letters and numbers avoid URL-encoding issues).
3. **Network Access:** add `0.0.0.0/0` (Allow Access From Anywhere). Vercel's IPs change, so a fixed allow-list will not work.
4. **Connect → Drivers:** copy the connection string, replace `<password>`, and add a database name (for example `/finflow`) before the `?`.

### 13.2 Vercel
1. Push the project to GitHub.
2. In Vercel, **Add New → Project** and import the repository. The framework (Next.js) is detected automatically.
3. Add the environment variables `MONGODB_URI` and `JWT_SECRET` (for Production).
4. Click **Deploy**.
5. Whenever you change an environment variable, open **Deployments → ⋯ → Redeploy**.

### 13.3 After deployment
1. Open the live URL and log in with a demo account.
2. Load demo data (section 12).
3. Remove the seed routes and redeploy before final submission.

### 13.4 Keeping the free cluster alive
Atlas pauses free clusters after a period of inactivity and may delete a cluster that stays paused for a long time. Open the app every few weeks. If the site shows a connection error, open Atlas and click **Resume** on the cluster. Do not delete the Atlas project or cluster.

---

## 14. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `querySrv ENOTFOUND _mongodb._tcp.cluster0.xxxxx.mongodb.net` | The cluster hostname in `MONGODB_URI` no longer exists (cluster deleted) or has a typo. | Create or locate the cluster, copy its connection string again and update `MONGODB_URI` in Vercel, then redeploy. |
| `MongooseServerSelectionError` / timeout | Cluster paused, or Atlas Network Access does not allow Vercel. | Resume the cluster. Add `0.0.0.0/0` in **Network Access**. |
| `bad auth: Authentication failed` | Wrong database username or password in the URI. | Fix the credentials. URL-encode special characters in the password. |
| `MONGODB_URI is not set` | Environment variable missing in production. | Add it in Vercel and redeploy. |
| Changed an env var but nothing changed | Old deployment still running. | Redeploy after editing variables. |
| Dashboard shows `$0` / "No invoices found" | Database is empty for this account. | Seed data while logged in as that same account (section 12). |
| `Unauthorized. Please log in first.` on a seed URL | No valid login cookie in that browser. | Log in first, then open the seed URL in the same browser (not incognito). |
| Seed URL worked but pages are still empty | Seeded while logged in as the other account. | Log in as the correct account and seed again. |
| `Not authorized for sme portal` | Using the wrong portal card for that account. | Use the SME card for `sme@finflow.com` and the Individual card for `individual@finflow.com`. |
| 404 on `/api/seed-individual` | Route file not deployed, or placed in the wrong folder. | It must be at `app/api/seed-individual/route.js`. Push and wait for the deployment to finish. |
| `Invalid credentials` for a demo account | The account was created earlier with a different password. | Use that original password, or delete the user document in Atlas and log in again to recreate it. |

**Where to look for errors:** Vercel → your project → **Logs** (server-side errors from API routes), and the browser's developer console → **Network** tab (response body of failed API calls).

---

## 15. Known Limitations

These are documented honestly so that evaluators and future contributors know the current scope.

- **No edit or delete.** Most API routes support only `GET` and `POST`. Records can be created and listed but not updated or removed from the UI.
- **Sign Out is client-side only.** The Sign Out button tries to clear the `token` cookie with JavaScript, but an HttpOnly cookie cannot be removed that way. The user is redirected to the home page, but the session cookie can remain valid until it expires or is replaced by a new login. A proper fix is a `POST /api/auth/logout` route that clears the cookie on the server.
- **Page protection is client-side.** Dashboard pages redirect after calling `/api/auth/me`. Data is still protected, because the API routes verify the JWT. There is no Next.js middleware guarding the page routes.
- **Role is not enforced inside every API route.** The routes verify the user but do not check whether an individual account is calling SME endpoints (or the reverse).
- **Illustrative calculations.** Tax is a flat 22%. The "+2.5% from last month" label on the dashboard is static text. The forecast multiplies total net (all recorded transactions) by 6 rather than modelling monthly data. The SME report chart builds a distribution from current totals instead of real history.
- **AI Assistant is a placeholder.** It returns canned responses and does not call any model.
- **Bank "connection" is manual.** There is no live banking or payment integration.
- **Basic validation.** Server-side validation is limited to required fields and Mongoose schema checks.
- **Ledger is not enforced as balanced.** The double-entry ledger does not check that debits equal credits.
- **Weak default JWT secret.** If `JWT_SECRET` is not set, a hardcoded fallback is used.
- **Currency is hardcoded to `$`.**

---

## 16. Future Enhancements

- Edit and delete for every record type
- A server-side logout route and Next.js middleware for page protection
- Role checks inside API routes
- Real AI assistant using an LLM API with the user's own financial data as context
- Real monthly aggregation for forecasts, reports and trend indicators
- Invoice PDF generation and email sending
- Recurring transactions, receipt upload and CSV import/export
- Balanced-entry validation for the ledger, and automatic account balance updates
- Bank integration (for example Plaid or an Indian account-aggregator API)
- Multi-currency support, input validation with a schema library (for example Zod), automated tests and CI

---

## 17. Utility Scripts

| File | Purpose |
|---|---|
| `seed_users.js` | Optional command-line seeder. Creates both demo accounts and sample data. Reads the database URL from the `MONGODB_URI` environment variable. |
| `replace.js` | One-off development script used to refactor the SME pages: it replaced hardcoded hex colors (for example `'#0f172a'`) with CSS variables (for example `'var(--text-primary)'`) so the SME portal supports the dark/light theme. It is not needed to run the app. |
| `test_api.js` | A tiny smoke test that sends a registration request to `http://localhost:3000/api/auth/register`. Run it with `node test_api.js` while the dev server is running. |

---

## License & Credits

Built as a final-year project. Replace this section with your name, institution, guide and license information.

- Framework: [Next.js](https://nextjs.org/)
- Database: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- Charts: [Chart.js](https://www.chartjs.org/)
- Icons: [Font Awesome](https://fontawesome.com/)
- Fonts: [Geist](https://vercel.com/font)
