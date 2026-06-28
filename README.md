# 📱 Premium Expense Tracker

A production-ready personal finance manager designed with a premium fintech UI/UX reminiscent of **CRED** and **Google Wallet**. Features glassmorphism, smooth animations, interactive data visualizer charts, customizable security locks, and a robust PostgreSQL/Express.js backend server.

---

## 🎨 Screen Showcase

<p align="center">
  <img src="assets/onboarding.png" width="30%" alt="Onboarding App Slide" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="assets/budget.png" width="30%" alt="Budgets Progress Tracker" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="assets/reports.png" width="30%" alt="Analytical Dashboard Reports" />
</p>

---

## 🚀 Key Features

* **Premium Glassmorphic UI**: High-fidelity dark mode layouts designed using predefined design systems.
* **Onboarding & Auth Flow**: Interactive slider walks users through setup followed by Login, SignUp (with confirm validations), and Passcode recovery actions.
* **Home Dashboard**: Dynamic summary showing net assets, monthly savings rates, category breakdowns, quick actions, and recent transaction feeds.
* **Analytical Reports**: Fully interactive data charts including Category Expense allocations (Pie Chart) and Income vs Expense trends (Line/Bar charts) with PDF and CSV statement exporters.
* **Budget Allocator**: Set target limits per category with progress indicators and remaining balance indicators.
* **Passcode PIN Security Lock**: Opt-in numerical PIN screen covering the app on startup to secure financial records.
* **Robust Express Server**: REST API backend utilizing PostgreSQL database tables for seamless state sync.

---

## 💻 Tech Stack

### Frontend Client
* **Core**: React Native, TypeScript, Expo Router v56
* **State Management**: Redux Toolkit (auth, settings slices)
* **API Requests**: React Query (TanStack Query), Axios
* **UI & Aesthetics**: React Native Paper, React Native SVG, React Native Chart Kit
* **Forms & Validation**: React Hook Form

### Backend Server & Database
* **Server**: Node.js, Express.js
* **Database**: PostgreSQL (relational tables for users, budgets, transactions, savings, and reminders)
* **Authentication**: JWT token headers

---

## 🛠 Setup & Run Instructions

### 1. Backend Server Setup
Navigate into the `backend/` directory:
```bash
cd backend
npm install
```
Configure your database credentials in the `backend/.env` file:
```env
PORT=5000
DB_USER=postgres
DB_HOST=localhost
DB_NAME=expense_tracker
DB_PASSWORD=your_postgres_password
DB_PORT=5432
JWT_SECRET=super_secret_jwt_key
```
Initialize the database tables:
```bash
psql -U postgres -f schema.sql
```
Start the local server:
```bash
npm start
```

### 2. Frontend React Native App Setup
Install dependencies in the root project folder:
```bash
npm install --legacy-peer-deps
```
Configure your emulator connection. If testing on Android emulator, start the Expo package manager:
```bash
npx expo start -c --android
```

---

## 🗄 Database Schema Description

The application manages PostgreSQL tables structured as follows:
* `users`: Auth user credentials, names, and photo assets.
* `categories`: Master list of transaction categories (Food, Shopping, Salary, Investment).
* `transactions`: Log details mapping type, amounts, payment channels (UPI, Cash, Cards), timestamps, locations, and tag arrays.
* `budgets`: Custom monthly constraints per category linked to current expenditure.
* `savings_goals`: Goal targets, saved ratios, deadlines, and accomplishments.
* `notifications`: Reminders for bill payments and budget threshold alerts.
