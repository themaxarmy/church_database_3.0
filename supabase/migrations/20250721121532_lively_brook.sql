-- Export Data from Supabase
-- Run these queries in your Supabase SQL Editor to export existing data

-- Export users (excluding sensitive data)
SELECT 
    id,
    email,
    status,
    role,
    approved_by,
    approved_at,
    created_at,
    updated_at
FROM auth.users 
JOIN public.users ON auth.users.id = public.users.id
ORDER BY created_at;

-- Export form records
SELECT 
    id,
    first_name,
    last_name,
    other_names,
    date_of_birth,
    picture,
    created_at,
    updated_at
FROM form_records
ORDER BY created_at;

-- Alternative: Export as CSV format
-- Copy the results and save as CSV files

-- For importing into PostgreSQL, you can use:
-- \COPY users(id, email, status, role, approved_by, approved_at, created_at, updated_at) FROM 'users.csv' DELIMITER ',' CSV HEADER;
-- \COPY form_records(id, first_name, last_name, other_names, date_of_birth, picture, created_at, updated_at) FROM 'records.csv' DELIMITER ',' CSV HEADER;