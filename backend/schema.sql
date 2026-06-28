-- Expense Tracker Database Schema

-- Enable UUID extension if supported, though we can use standard auto-incrementing serials or string ids
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    photo_url TEXT,
    currency VARCHAR(10) DEFAULT 'USD',
    language VARCHAR(10) DEFAULT 'en',
    dark_mode BOOLEAN DEFAULT TRUE,
    pin_lock VARCHAR(4) DEFAULT NULL,
    fingerprint_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'income' or 'expense'
    icon VARCHAR(100) NOT NULL, -- Icon identifier for rendering
    color VARCHAR(20) NOT NULL -- HSL/Hex color code for rendering
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'income' or 'expense'
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    merchant VARCHAR(255) NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'Cash', 'UPI', 'Debit Card', 'Credit Card', 'Wallet', 'Bank Transfer'
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time VARCHAR(10), -- e.g., '14:30'
    notes TEXT,
    receipt_url TEXT,
    location VARCHAR(255),
    tags TEXT[], -- Array of tag strings
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_period VARCHAR(50) DEFAULT NULL, -- 'daily', 'weekly', 'monthly', 'yearly'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    period VARCHAR(20) NOT NULL, -- 'daily', 'weekly', 'monthly'
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_category_period UNIQUE (user_id, category_id, period)
);

-- Bills / Reminders Table
CREATE TABLE IF NOT EXISTS bills (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(12, 2) NOT NULL,
    name VARCHAR(255) NOT NULL, -- 'Rent', 'Electricity', etc.
    category VARCHAR(100) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'unpaid', -- 'paid', 'unpaid'
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_period VARCHAR(50) DEFAULT 'monthly',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Savings Goals Table
CREATE TABLE IF NOT EXISTS goals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    target_amount DECIMAL(12, 2) NOT NULL,
    saved_amount DECIMAL(12, 2) DEFAULT 0.00,
    deadline DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'bill_reminder', 'budget_exceeded', 'goal_reached', 'summary'
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pre-populate Default Categories
INSERT INTO categories (name, type, icon, color) VALUES
-- Expenses
('Food', 'expense', 'food', '#FF6B6B'),
('Shopping', 'expense', 'shopping', '#4D96FF'),
('Travel', 'expense', 'travel', '#6BCB77'),
('Fuel', 'expense', 'fuel', '#FFD93D'),
('Medical', 'expense', 'medical', '#FF8AAE'),
('Rent', 'expense', 'rent', '#9B5DE5'),
('Electricity', 'expense', 'electricity', '#F15BB5'),
('Internet', 'expense', 'internet', '#00F5D4'),
('Entertainment', 'expense', 'entertainment', '#00BBF9'),
('Education', 'expense', 'education', '#8338EC'),
('Investment', 'expense', 'investment', '#38B000'),
('Others', 'expense', 'others', '#6C757D'),
-- Incomes
('Salary', 'income', 'salary', '#2EC4B6'),
('Business', 'income', 'business', '#FF9F1C'),
('Investment', 'income', 'investment', '#38B000'),
('Others', 'income', 'others', '#6C757D')
ON CONFLICT DO NOTHING;
