-- Users (admins + residents)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255),
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin','resident')),
  phone VARCHAR(20),
  flat_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Flats
CREATE TABLE flats (
  id SERIAL PRIMARY KEY,
  flat_number VARCHAR(20) UNIQUE NOT NULL,
  owner_name VARCHAR(100),
  email VARCHAR(150),
  phone VARCHAR(20),
  flat_type VARCHAR(10),
  is_active BOOLEAN DEFAULT true,
  deleted_at TIMESTAMP
);

-- Subscription plans
CREATE TABLE subscription_plans (
  id SERIAL PRIMARY KEY,
  flat_type VARCHAR(10) NOT NULL,
  monthly_amount INTEGER NOT NULL,
  effective_from DATE DEFAULT CURRENT_DATE,
  effective_to DATE
);

-- Monthly records
CREATE TABLE monthly_records (
  id SERIAL PRIMARY KEY,
  flat_id INTEGER REFERENCES flats(id),
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  payment_mode VARCHAR(20),
  payment_date TIMESTAMP,
  UNIQUE (flat_id, month, year)
);

-- Payments
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  flat_id INTEGER REFERENCES flats(id),
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  payment_mode VARCHAR(20),
  transaction_id VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FCM tokens
CREATE TABLE notification_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Constraints
ALTER TABLE users
  ADD CONSTRAINT fk_users_flat FOREIGN KEY (flat_id) REFERENCES flats(id);

ALTER TABLE users
  ADD CONSTRAINT uq_users_flat UNIQUE (flat_id);
