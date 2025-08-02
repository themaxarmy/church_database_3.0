# MongoDB Atlas Setup Guide

## Step 1: Create MongoDB Atlas Account

1. **Go to MongoDB Atlas**: Visit https://cloud.mongodb.com
2. **Sign Up**: Create a free account or sign in if you already have one
3. **Choose Free Tier**: Select the M0 Sandbox (Free Forever) option

## Step 2: Create a New Cluster

1. **Create New Project** (if needed):
   - Click "New Project"
   - Name it "Holy Hill Records" or similar
   - Click "Create Project"

2. **Build a Database**:
   - Click "Build a Database"
   - Choose **M0 FREE** tier
   - Select your preferred cloud provider (AWS recommended)
   - Choose a region close to your location
   - Name your cluster (e.g., "holy-hill-cluster")
   - Click "Create"

## Step 3: Configure Database Access

1. **Create Database User**:
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `holy-hill-admin` (or your preference)
   - Password: Generate a secure password (save this!)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

## Step 4: Configure Network Access

1. **Add IP Address**:
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production: Add your specific IP addresses
   - Click "Confirm"

## Step 5: Get Connection String

1. **Connect to Cluster**:
   - Go to "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Drivers"
   - Select "Node.js" and version "4.1 or later"
   - Copy the connection string

2. **Your connection string will look like**:
   ```
   mongodb+srv://<username>:<password>@holy-hill-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Configure Environment Variables

1. **Create `.env` file** in your project root:
   ```env
   # MongoDB Atlas Configuration
   MONGODB_URI=mongodb+srv://holy-hill-admin:YOUR_PASSWORD@holy-hill-cluster.xxxxx.mongodb.net/holy-hill-db?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random-123456789
   JWT_EXPIRES_IN=7d

   # Server Configuration
   PORT=3001
   NODE_ENV=development

   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:5173
   ```

2. **Replace placeholders**:
   - Replace `YOUR_PASSWORD` with your database user password
   - Replace `holy-hill-cluster.xxxxx` with your actual cluster name
   - Replace `JWT_SECRET` with a long, random string

## Step 7: Test Connection

1. **Install dependencies**:
   ```bash
   npm install
   cd server
   npm install
   cd ..
   ```

2. **Start the application**:
   ```bash
   npm start
   ```

3. **Check logs**: You should see:
   ```
   Connected to MongoDB Atlas
   Database indexes created successfully
   Server running on port 3001
   ```

## Step 8: Verify Setup

1. **Open your browser**: Go to http://localhost:5173
2. **Test data collection**: Go to http://localhost:5173/collect
3. **Create an account**: Sign up with any email
4. **Check database**: In MongoDB Atlas, go to "Browse Collections" to see your data

## Troubleshooting

### Connection Issues
- **Check IP whitelist**: Ensure 0.0.0.0/0 is added for development
- **Verify credentials**: Double-check username and password
- **Check connection string**: Ensure no extra spaces or characters

### Authentication Issues
- **Database user**: Ensure user has "Read and write to any database" privileges
- **Password special characters**: If password has special characters, URL encode them

### Common Errors
- `MongoNetworkError`: Usually IP whitelist or connection string issue
- `Authentication failed`: Wrong username/password
- `ENOTFOUND`: DNS resolution issue, check connection string

## Production Deployment

For production deployment:

1. **Restrict IP Access**: Remove 0.0.0.0/0 and add your server's IP
2. **Use Environment Variables**: Never commit credentials to code
3. **Enable Monitoring**: Set up MongoDB Atlas monitoring and alerts
4. **Backup Strategy**: Configure automated backups
5. **Connection Pooling**: MongoDB driver handles this automatically

## Database Structure

Your MongoDB Atlas database will automatically create these collections:

### `users` Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  status: String (pending|approved|rejected),
  role: String (user|admin|super_admin),
  approvedBy: ObjectId (optional),
  approvedAt: Date (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### `form_records` Collection
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  otherNames: String,
  dateOfBirth: String,
  picture: String (base64 or URL),
  createdAt: Date,
  updatedAt: Date
}
```

## Next Steps

Once connected:
1. Sign up with `dinkomax@gmail.com` to become super admin
2. Test the data collection form
3. Manage users through the admin interface
4. Monitor your database usage in MongoDB Atlas dashboard

## Support

- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- MongoDB Node.js Driver: https://docs.mongodb.com/drivers/node/
- Project Issues: Check the console logs for detailed error messages