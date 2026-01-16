-- Smart Queue Token System Database Schema

CREATE DATABASE IF NOT EXISTS queue_system;
USE queue_system;

-- Counters table for different service types
CREATE TABLE IF NOT EXISTS counters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    counter_name VARCHAR(100) NOT NULL,
    counter_number VARCHAR(10) NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tokens table
CREATE TABLE IF NOT EXISTS tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    token_number VARCHAR(20) NOT NULL UNIQUE,
    service_type VARCHAR(100) NOT NULL,
    customer_name VARCHAR(255),
    customer_mobile VARCHAR(20),
    status ENUM('waiting', 'serving', 'completed', 'cancelled') DEFAULT 'waiting',
    priority ENUM('normal', 'high', 'urgent') DEFAULT 'normal',
    counter_id INT,
    queue_position INT,
    estimated_wait_time INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    called_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (counter_id) REFERENCES counters(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_service_type (service_type),
    INDEX idx_created_at (created_at)
);

-- Service types table
CREATE TABLE IF NOT EXISTS service_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    service_name VARCHAR(100) NOT NULL UNIQUE,
    service_code VARCHAR(10) NOT NULL UNIQUE,
    average_service_time INT DEFAULT 5,
    is_active BOOLEAN DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role ENUM('admin', 'operator') DEFAULT 'operator',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Queue settings table
CREATE TABLE IF NOT EXISTS queue_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Token history for analytics
CREATE TABLE IF NOT EXISTS token_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    token_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    performed_by VARCHAR(100),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_token_id (token_id),
    INDEX idx_created_at (created_at)
);

-- Insert default service types
INSERT INTO service_types (service_name, service_code, average_service_time, description) VALUES
('General Inquiry', 'GEN', 5, 'General questions and information'),
('Account Services', 'ACC', 10, 'Account related services'),
('Technical Support', 'TEC', 15, 'Technical assistance and troubleshooting'),
('Payment & Billing', 'PAY', 8, 'Payment processing and billing inquiries'),
('Document Services', 'DOC', 12, 'Document submission and verification');

-- Insert default counters
INSERT INTO counters (counter_name, counter_number, service_type) VALUES
('Counter 1', 'C1', 'General Inquiry'),
('Counter 2', 'C2', 'Account Services'),
('Counter 3', 'C3', 'Technical Support'),
('Counter 4', 'C4', 'Payment & Billing'),
('Counter 5', 'C5', 'Document Services');

-- Insert default admin user (password: admin123 - hashed with password_hash)
INSERT INTO admin_users (username, password, full_name, role) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Administrator', 'admin');

-- Insert default settings
INSERT INTO queue_settings (setting_key, setting_value) VALUES
('organization_name', 'Smart Queue System'),
('auto_call_next', 'true'),
('display_refresh_interval', '5'),
('allow_priority_tokens', 'true'),
('max_tokens_per_day', '1000');
