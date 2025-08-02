# Local PostgreSQL Migration Guide

## Step 1: Install PostgreSQL Locally

### On macOS (using Homebrew):
```bash
brew install postgresql
brew services start postgresql
```

### On Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### On Windows:
1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user

## Step 2: Create Database and User

Connect to PostgreSQL as the postgres user:
```bash
# On macOS/Linux
psql postgres

# On Windows (from Command Prompt)
psql -U postgres
```

Create database and user:
```sql
-- Create database
CREATE DATABASE holy_hill_records;

-- Create user
CREATE USER holy_hill_user WITH PASSWORD 'your_secure_password_here';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE holy_hill_records TO holy_hill_user;

-- Connect to the new database
\c holy_hill_records;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO holy_hill_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO holy_hill_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO holy_hill_user;

-- Exit psql
\q
```

## Step 3: Create Database Schema

Connect to your new database:
```bash
psql -U holy_hill_user -d holy_hill_records -h localhost
```

Run the schema creation script (see schema.sql file).

## Step 4: Environment Configuration

Update your `.env` file with local PostgreSQL connection details:

```env
# Local PostgreSQL Configuration
DATABASE_URL=postgresql://holy_hill_user:your_secure_password_here@localhost:5432/holy_hill_records

# JWT Configuration (keep existing)
JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random-123456789
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3001
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

## Step 5: Install Dependencies

You'll need to install PostgreSQL client library:

```bash
npm install pg @types/pg
```

## Step 6: Test Connection

Use the connection test script to verify your setup:

```bash
node test-connection.js
```

## Step 7: Data Migration (Optional)

If you have existing data in Supabase, you can export it and import to local PostgreSQL:

### Export from Supabase:
1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Run export queries (see export-data.sql)
4. Save the results as CSV or SQL

### Import to Local PostgreSQL:
```bash
# For SQL files
psql -U holy_hill_user -d holy_hill_records -f exported_data.sql

# For CSV files
psql -U holy_hill_user -d holy_hill_records -c "\COPY users FROM 'users.csv' DELIMITER ',' CSV HEADER;"
```

## Troubleshooting

### Connection Issues:
- Ensure PostgreSQL is running: `brew services list | grep postgresql` (macOS)
- Check if port 5432 is available: `lsof -i :5432`
- Verify user permissions: `psql -U holy_hill_user -d holy_hill_records -c "SELECT current_user;"`

### Permission Issues:
```sql
-- Grant additional permissions if needed
GRANT USAGE ON SCHEMA public TO holy_hill_user;
GRANT CREATE ON SCHEMA public TO holy_hill_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO holy_hill_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO holy_hill_user;
```

### Performance Optimization:
```sql
-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_form_records_created_at ON form_records(created_at);
CREATE INDEX idx_form_records_name ON form_records(first_name, last_name);
```

## Backup Strategy

Set up regular backups:
```bash
# Create backup script
#!/bin/bash
pg_dump -U holy_hill_user -h localhost holy_hill_records > backup_$(date +%Y%m%d_%H%M%S).sql

# Add to crontab for daily backups
# 0 2 * * * /path/to/backup_script.sh
```

## Next Steps

1. Update your application code to use the new database connection
2. Test all functionality thoroughly
3. Set up monitoring and logging
4. Configure backup procedures
5. Consider connection pooling for production use