# Supabase Setup Guide

## Step 1: Connect to Supabase

1. **Click "Connect to Supabase"** in the top right corner of your Bolt interface
2. **Create or select your organization** in the Supabase setup flow
3. **Create a new project** named "holy-hill-records" (or select an existing one)
4. **Complete the connection setup** - this will automatically configure your environment variables

## Step 2: Database Schema Setup

Once connected, I'll create the necessary database tables and security policies for you. The schema will include:

### Tables

#### `users` Table
- `id` (uuid, primary key) - Links to auth.users
- `email` (text, unique)
- `status` (text) - 'pending', 'approved', 'rejected'
- `role` (text) - 'user', 'admin', 'super_admin'
- `approved_by` (uuid, optional) - References users.id
- `approved_at` (timestamptz, optional)
- `created_at` (timestamptz, default now())
- `updated_at` (timestamptz, default now())

#### `form_records` Table
- `id` (uuid, primary key, default gen_random_uuid())
- `first_name` (text, required)
- `last_name` (text, required)
- `other_names` (text, optional)
- `date_of_birth` (date, required)
- `picture` (text, optional) - URL to Supabase Storage
- `created_at` (timestamptz, default now())
- `updated_at` (timestamptz, default now())

### Storage Buckets

#### `profile-pictures` Bucket
- Public read access
- Authenticated write access
- File size limit: 5MB
- Allowed file types: image/*

### Row Level Security (RLS) Policies

#### Users Table Policies
- Users can read their own profile
- Super admins can read all users
- Users can update their own profile (limited fields)
- Super admins can update user status and roles

#### Form Records Policies
- Anyone can insert records (public form)
- Authenticated approved users can read all records
- Authenticated approved users can update/delete records

#### Storage Policies
- Anyone can read profile pictures
- Authenticated users can upload profile pictures

## Step 3: Features

### Authentication
- **Email/Password Sign Up** - New users start with 'pending' status
- **Automatic Super Admin** - First user with 'dinkomax@gmail.com' gets super_admin role
- **Role-Based Access** - user, admin, super_admin roles
- **Account Approval** - Super admins must approve new accounts

### Real-time Features
- **Live Updates** - Changes sync instantly across all clients
- **Real-time Notifications** - See new records and user registrations immediately
- **Collaborative Management** - Multiple admins can work simultaneously

### Data Collection
- **Public Form** - Anyone can submit records at `/collect`
- **Image Upload** - Profile pictures stored in Supabase Storage
- **Form Validation** - Client and server-side validation
- **Responsive Design** - Works on all devices

### User Management (Super Admin Only)
- **Approve/Reject Users** - Control who can access the system
- **Role Management** - Assign user, admin, or super_admin roles
- **User Search** - Find users by email
- **Status Filtering** - Filter by pending, approved, rejected

### Records Management
- **View All Records** - See all submitted form data
- **Search Records** - Find records by name
- **Real-time Updates** - See new submissions immediately
- **Export Data** - Download records for external use

## Step 4: Security Features

### Database Security
- **Row Level Security (RLS)** - Database-level access control
- **JWT Authentication** - Secure token-based authentication
- **Role-based Permissions** - Different access levels for different users
- **SQL Injection Protection** - Parameterized queries prevent attacks

### Storage Security
- **Secure File Upload** - Files stored in Supabase Storage
- **Access Control** - Public read, authenticated write
- **File Type Validation** - Only images allowed
- **Size Limits** - 5MB maximum file size

### Application Security
- **HTTPS Only** - All connections encrypted
- **CORS Protection** - Cross-origin request protection
- **Input Validation** - All user input validated
- **XSS Protection** - Cross-site scripting prevention

## Step 5: Deployment

### Environment Variables
The following environment variables are automatically configured when you connect to Supabase:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

### Production Deployment
1. **Build the application**: `npm run build`
2. **Deploy to your preferred platform** (Netlify, Vercel, etc.)
3. **Environment variables are automatically included** in the build

## Step 6: Usage

### For End Users
1. **Submit Records** - Visit `/collect` to submit personal information
2. **Create Account** - Sign up at `/auth/signup`
3. **Wait for Approval** - Account must be approved by super admin
4. **Access Dashboard** - View and manage records once approved

### For Super Admins
1. **Sign up with dinkomax@gmail.com** - Automatically becomes super admin
2. **Approve Users** - Go to User Management to approve/reject accounts
3. **Manage Roles** - Assign admin roles to trusted users
4. **Monitor System** - View all records and user activity

## Step 7: Advantages of Supabase

### Technical Benefits
- **PostgreSQL Database** - Reliable, ACID-compliant relational database
- **Real-time Subscriptions** - Live updates without polling
- **Built-in Authentication** - No need to build auth from scratch
- **Row Level Security** - Database-level security policies
- **Auto-generated APIs** - REST and GraphQL APIs automatically created

### Developer Experience
- **TypeScript Support** - Full type safety with generated types
- **Local Development** - Can run Supabase locally for development
- **Migration System** - Version-controlled database changes
- **Dashboard** - Web interface for database management
- **Monitoring** - Built-in analytics and logging

### Scalability
- **Auto-scaling** - Handles traffic spikes automatically
- **Global CDN** - Fast file delivery worldwide
- **Connection Pooling** - Efficient database connections
- **Backup & Recovery** - Automated backups and point-in-time recovery

## Step 8: Monitoring & Maintenance

### Database Monitoring
- **Query Performance** - Monitor slow queries in Supabase dashboard
- **Storage Usage** - Track database and file storage usage
- **Connection Limits** - Monitor concurrent connections
- **Error Logs** - Review application errors and database issues

### User Management
- **Active Users** - Track user engagement and activity
- **Registration Trends** - Monitor new user sign-ups
- **Role Distribution** - Balance of users, admins, and super admins
- **Approval Queue** - Keep track of pending user approvals

### Data Management
- **Record Growth** - Monitor form submission trends
- **Data Quality** - Review submitted records for completeness
- **Storage Usage** - Track profile picture storage consumption
- **Export Schedules** - Regular data backups and exports

## Troubleshooting

### Common Issues
- **RLS Policy Errors** - Check Row Level Security policies in Supabase dashboard
- **Authentication Issues** - Verify email confirmation settings
- **File Upload Failures** - Check storage bucket policies and file size limits
- **Real-time Not Working** - Verify WebSocket connections aren't blocked

### Debug Steps
1. **Check Supabase Dashboard** - Review logs and metrics
2. **Browser Console** - Look for JavaScript errors
3. **Network Tab** - Monitor API requests and responses
4. **Database Logs** - Review query execution and errors

## Support Resources

- **Supabase Documentation**: https://supabase.com/docs
- **PostgreSQL Guide**: https://supabase.com/docs/guides/database
- **Authentication Guide**: https://supabase.com/docs/guides/auth
- **Storage Guide**: https://supabase.com/docs/guides/storage
- **Real-time Guide**: https://supabase.com/docs/guides/realtime