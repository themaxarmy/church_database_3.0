# Firebase Setup Guide

## Step 1: Create Firebase Project

1. **Go to Firebase Console**: Visit https://console.firebase.google.com/
2. **Create New Project**: Click "Create a project"
3. **Project Name**: Enter "holy-hill-records" or your preferred name
4. **Google Analytics**: Choose whether to enable (optional)
5. **Create Project**: Click "Create project"

## Step 2: Enable Authentication

1. **Go to Authentication**: In the left sidebar, click "Authentication"
2. **Get Started**: Click "Get started" if first time
3. **Sign-in Method**: Click on "Sign-in method" tab
4. **Email/Password**: 
   - Click on "Email/Password"
   - Enable the first toggle (Email/Password)
   - Click "Save"

## Step 3: Create Firestore Database

1. **Go to Firestore**: In the left sidebar, click "Firestore Database"
2. **Create Database**: Click "Create database"
3. **Security Rules**: Start in "Test mode" (we'll secure it later)
4. **Location**: Choose a location close to your users
5. **Done**: Click "Done"

## Step 4: Enable Storage

1. **Go to Storage**: In the left sidebar, click "Storage"
2. **Get Started**: Click "Get started"
3. **Security Rules**: Start in test mode
4. **Location**: Use the same location as Firestore
5. **Done**: Click "Done"

## Step 5: Get Configuration

1. **Project Settings**: Click the gear icon ⚙️ next to "Project Overview"
2. **General Tab**: Scroll down to "Your apps"
3. **Add Web App**: Click the `</>` icon
4. **App Nickname**: Enter "Holy Hill Web App"
5. **Firebase Hosting**: Skip for now
6. **Register App**: Click "Register app"
7. **Copy Config**: Copy the firebaseConfig object values

## Step 6: Configure Environment Variables

1. **Create `.env` file** in your project root:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key-here
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```

2. **Replace with your actual values** from the Firebase config

## Step 7: Set Up Security Rules

### Firestore Rules
1. **Go to Firestore**: Click "Firestore Database"
2. **Rules Tab**: Click on "Rules"
3. **Replace with**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Users collection - users can read/write their own data
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         allow read: if request.auth != null && 
           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
       }
       
       // Form records - authenticated users can read, anyone can create
       match /form_records/{recordId} {
         allow read, write: if request.auth != null;
         allow create: if true; // Public form submission
       }
     }
   }
   ```

### Storage Rules
1. **Go to Storage**: Click "Storage"
2. **Rules Tab**: Click on "Rules"
3. **Replace with**:
   ```javascript
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /profile-pictures/{allPaths=**} {
         allow read: if true;
         allow write: if request.auth != null;
       }
     }
   }
   ```

## Step 8: Test the Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the application**:
   ```bash
   npm run dev
   ```

3. **Test features**:
   - Visit http://localhost:5173/firebase-collect
   - Submit a test record
   - Sign up for an account
   - Check Firebase Console to see data

## Step 9: Update App to Use Firebase

Update your `src/App.tsx` to include Firebase routes:

```tsx
import { FirebaseDataCollection } from './pages/FirebaseDataCollection';
import { FirebaseAuthProvider } from './contexts/FirebaseAuthContext';

// Add this route:
<Route path="/firebase-collect" element={<FirebaseDataCollection />} />

// Wrap your app with FirebaseAuthProvider instead of AuthProvider
```

## Database Structure

Firebase will automatically create these collections:

### `users` Collection
```javascript
{
  id: "auto-generated-id",
  uid: "firebase-auth-uid",
  email: "user@example.com",
  status: "pending|approved|rejected",
  role: "user|admin|super_admin",
  createdAt: Timestamp,
  updatedAt: Timestamp,
  approvedAt: Timestamp (optional)
}
```

### `form_records` Collection
```javascript
{
  id: "auto-generated-id",
  firstName: "John",
  lastName: "Doe",
  otherNames: "Middle",
  dateOfBirth: "1990-01-01",
  picture: "https://firebasestorage.googleapis.com/...",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## Advantages of Firebase

- **Real-time Updates**: Changes sync instantly across all clients
- **Offline Support**: Works offline and syncs when back online
- **Scalability**: Automatically scales with your user base
- **Security**: Built-in authentication and security rules
- **File Storage**: Integrated file storage for images
- **No Server Management**: Fully managed backend service

## Production Considerations

1. **Security Rules**: Review and tighten security rules
2. **Indexes**: Firebase will suggest indexes as you query
3. **Billing**: Monitor usage in Firebase Console
4. **Backup**: Enable automatic backups
5. **Monitoring**: Set up alerts for errors and usage

## Troubleshooting

### Common Issues
- **Permission Denied**: Check Firestore security rules
- **Storage Upload Fails**: Check Storage security rules
- **Auth Errors**: Verify API keys and auth domain
- **CORS Issues**: Ensure domain is authorized in Firebase Console

### Debug Steps
1. Check browser console for errors
2. Verify environment variables are loaded
3. Test Firebase connection in browser dev tools
4. Check Firebase Console for error logs

## Support Resources

- Firebase Documentation: https://firebase.google.com/docs
- Firestore Guide: https://firebase.google.com/docs/firestore
- Firebase Auth: https://firebase.google.com/docs/auth
- Firebase Storage: https://firebase.google.com/docs/storage