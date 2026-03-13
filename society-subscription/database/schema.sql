CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  password VARCHAR(255),
  role VARCHAR(20),
  phone VARCHAR(20),
  flat_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE flats (
  id SERIAL PRIMARY KEY,
  flat_number VARCHAR(20),
  owner_name VARCHAR(100),
  email VARCHAR(150),
  phone VARCHAR(20),
  flat_type VARCHAR(10),
  is_active BOOLEAN DEFAULT true,
  deleted_at TIMESTAMP
);

CREATE TABLE subscription_plans (
  id SERIAL PRIMARY KEY,
  flat_type VARCHAR(10),
  monthly_amount INTEGER,
  effective_from DATE DEFAULT CURRENT_DATE,
  effective_to DATE
);

CREATE TABLE monthly_records (
  id SERIAL PRIMARY KEY,
  flat_id INTEGER REFERENCES flats(id),
  month INTEGER,
  year INTEGER,
  amount INTEGER,
  status VARCHAR(20),
  payment_mode VARCHAR(20),
  payment_date TIMESTAMP,
  UNIQUE (flat_id, month, year)
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  flat_id INTEGER REFERENCES flats(id),
  month INTEGER,
  year INTEGER,
  amount INTEGER,
  payment_mode VARCHAR(20),
  transaction_id VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notification_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD CONSTRAINT fk_users_flat FOREIGN KEY (flat_id) REFERENCES flats(id);
ALTER TABLE users ADD CONSTRAINT uq_users_flat UNIQUE (flat_id);
