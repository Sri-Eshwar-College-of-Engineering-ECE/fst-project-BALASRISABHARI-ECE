-- ============================================================
-- Disaster Relief Resource Management System - SQL Schema
-- ============================================================

-- Drop tables if they exist (for clean re-run)
DROP TABLE IF EXISTS volunteer_tasks CASCADE;
DROP TABLE IF EXISTS requests CASCADE;
DROP TABLE IF EXISTS resources CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ─── Users Table ─────────────────────────────────────────────
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user', -- 'admin', 'volunteer', 'user'
    phone VARCHAR(20),
    is_available BOOLEAN DEFAULT TRUE,         -- for volunteers
    location_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Resources Table ─────────────────────────────────────────
CREATE TABLE resources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Food', 'Water', 'Medical', 'Shelter')),
    quantity INTEGER NOT NULL DEFAULT 0,
    unit VARCHAR(50) DEFAULT 'units',
    location_name VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    is_available BOOLEAN DEFAULT TRUE,
    added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Help Requests Table ──────────────────────────────────────
CREATE TABLE requests (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Food', 'Water', 'Medical', 'Shelter')),
    description TEXT,
    quantity_needed INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Delivered', 'Rejected')),
    location_name VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    urgency VARCHAR(20) DEFAULT 'Normal' CHECK (urgency IN ('Low', 'Normal', 'High', 'Critical')),
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Volunteer Tasks Table ────────────────────────────────────
CREATE TABLE volunteer_tasks (
    id SERIAL PRIMARY KEY,
    volunteer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    request_id INTEGER REFERENCES requests(id) ON DELETE CASCADE,
    assignment_status VARCHAR(50) DEFAULT 'Assigned' CHECK (assignment_status IN ('Assigned', 'In Progress', 'Completed', 'Cancelled')),
    notes TEXT,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- ─── Sample Data ──────────────────────────────────────────────

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, role, phone) VALUES
('Admin User', 'admin@disasterrelief.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '9876543210');

-- Volunteer users (password: Test@123)
INSERT INTO users (name, email, password_hash, role, phone, is_available, location_name) VALUES
('Ravi Kumar', 'ravi@volunteer.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'volunteer', '9876541234', TRUE, 'Chennai, Tamil Nadu'),
('Priya Singh', 'priya@volunteer.org', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'volunteer', '9876541235', TRUE, 'Mumbai, Maharashtra');

-- Affected users (password: Test@123)
INSERT INTO users (name, email, password_hash, role, phone, location_name) VALUES
('Arjun Sharma', 'arjun@user.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', '9876549876', 'Flood Zone A, Kerala'),
('Meena Patel', 'meena@user.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', '9876549877', 'Relief Camp B, Odisha');

-- Sample Resources
INSERT INTO resources (name, category, quantity, unit, location_name, latitude, longitude, added_by) VALUES
('Rice Bags (25kg)', 'Food', 500, 'bags', 'Central Warehouse, Chennai', 13.0827, 80.2707, 1),
('Drinking Water Bottles', 'Water', 2000, 'bottles', 'Distribution Hub, Mumbai', 19.0760, 72.8777, 1),
('First Aid Kits', 'Medical', 150, 'kits', 'Medical Camp Alpha, Bhubaneswar', 20.2961, 85.8245, 1),
('Emergency Tents', 'Shelter', 75, 'tents', 'Logistics Base, Kochi', 9.9312, 76.2673, 1),
('Blankets', 'Shelter', 300, 'pieces', 'Relief Depot, Cuttack', 20.4625, 85.8828, 1),
('Oral Rehydration Salts', 'Medical', 500, 'packets', 'Medical Camp Alpha, Bhubaneswar', 20.2961, 85.8245, 1),
('Ready-to-Eat Meals', 'Food', 1000, 'packets', 'Central Warehouse, Chennai', 13.0827, 80.2707, 1),
('Water Purification Tablets', 'Water', 800, 'strips', 'Distribution Hub, Mumbai', 19.0760, 72.8777, 1);

-- Sample Requests
INSERT INTO requests (user_id, category, description, quantity_needed, status, location_name, urgency) VALUES
(4, 'Food', 'Family of 5 stranded, no food for 2 days', 5, 'Approved', 'Flood Zone A, Kerala', 'Critical'),
(5, 'Water', 'Drinking water needed urgently at camp', 20, 'Pending', 'Relief Camp B, Odisha', 'High'),
(4, 'Medical', 'Elderly person needs blood pressure medication', 1, 'Delivered', 'Flood Zone A, Kerala', 'Critical'),
(5, 'Shelter', 'Need tent for family of 4', 1, 'Pending', 'Relief Camp B, Odisha', 'Normal');

-- Sample Volunteer Task
INSERT INTO volunteer_tasks (volunteer_id, request_id, assignment_status, notes) VALUES
(2, 1, 'Completed', 'Food delivered to the family at Zone A'),
(3, 2, 'In Progress', 'Heading to camp B with water supplies');
