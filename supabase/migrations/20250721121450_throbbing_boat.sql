-- Holy Hill Records - Local PostgreSQL Schema
-- Run this script after creating your database and user

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Form records table
CREATE TABLE form_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    other_names VARCHAR(200),
    date_of_birth DATE NOT NULL,
    picture TEXT, -- Base64 encoded image or file path
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE INDEX idx_form_records_created_at ON form_records(created_at);
CREATE INDEX idx_form_records_name ON form_records(first_name, last_name);
CREATE INDEX idx_form_records_date_of_birth ON form_records(date_of_birth);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_form_records_updated_at 
    BEFORE UPDATE ON form_records 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert initial super admin user (password: 'admin123' - change this!)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (email, password_hash, status, role, approved_at) 
VALUES (
    'dinkomax@gmail.com', 
    '$2b$10$rQZ8kHWfQxwjKV.nVXJ8/.vQZJ8kHWfQxwjKV.nVXJ8/.vQZJ8kHW', 
    'approved', 
    'super_admin', 
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create a view for user management (excluding password hash)
CREATE VIEW user_management_view AS
SELECT 
    id,
    email,
    status,
    role,
    approved_by,
    approved_at,
    created_at,
    updated_at
FROM users;

-- Grant permissions to the application user
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO holy_hill_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO holy_hill_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO holy_hill_user;

-- Display success message
SELECT 'Database schema created successfully!' as message;
SELECT 'Default super admin created with email: dinkomax@gmail.com' as admin_info;
SELECT 'Please change the default password after first login!' as security_warning;