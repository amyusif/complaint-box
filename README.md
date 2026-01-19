# Campus Complaints Management System 🎓

A comprehensive production-ready mobile application for managing student campus complaints built with **React Native**, **Expo**, **Firebase**, and **Cloudinary**.

## 🚀 Features

### User Features
- ✅ **Onboarding Experience** - Welcome screens with feature highlights
- ✅ **Authentication** - Email/password registration and login
- ✅ **Profile Management** - Create and edit student profiles
- ✅ **Submit Complaints** - Create detailed complaints with media attachments
- ✅ **Media Upload** - Photo and video attachments via Cloudinary
- ✅ **Location Tagging** - Optional geolocation for complaints
- ✅ **Anonymous Submissions** - Optional anonymity toggle
- ✅ **Real-time Tracking** - Track status (Submitted → In Progress → Resolved)
- ✅ **Comment System** - Thread discussions between students and admins
- ✅ **Dashboard** - Personal statistics and complaint overview
- ✅ **Push Notifications** - Receive updates on status changes
- ✅ **Dark/Light Mode** - System-aware theme switching
- ✅ **Offline Support** - Queue actions offline and sync when online

### Admin Features
- ✅ **Admin Dashboard** - Overview of all complaints
- ✅ **Complaint Management** - View, assign, and update status
- ✅ **Filter & Search** - Find complaints by status/category
- ✅ **Statistics** - Comprehensive analytics

## 📋 Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Firebase account and project
- Cloudinary account
- iOS Simulator (macOS) or Android Emulator

## 🛠️ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

The Firebase configuration is already set in `.env`. Update Cloudinary credentials:

```env
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_API_KEY=your_api_key
EXPO_PUBLIC_CLOUDINARY_API_SECRET=your_api_secret
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=complaints_upload
```

### 3. Setup Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Your project `complaints-6f354` is already configured
3. Enable Firestore Database (if not already enabled)
4. Enable Firebase Storage
5. Go to Firestore → Rules and paste content from `firestore.rules`
6. Go to Storage → Rules and paste content from `storage.rules`

### 4. Setup Cloudinary

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Create an unsigned upload preset named `complaints_upload`
3. Update `.env` with your credentials

### 5. Start Development

```bash
# Start Expo development server
npx expo start

# Run on iOS
npx expo start --ios

# Run on Android
npx expo start --android

# Run on web
npx expo start --web
```

## 📁 Project Structure

```
complaints/
├── src/
│   ├── components/          # Reusable UI components
│   ├── config/              # Firebase & Cloudinary config
│   ├── navigation/          # Navigation setup
│   ├── screens/             # All app screens
│   │   ├── auth/            # Login, Register, ForgotPassword
│   │   ├── complaints/      # Complaint screens
│   │   ├── admin/           # Admin dashboard
│   │   ├── onboarding/      # Onboarding flow
│   │   └── profile/         # User profile
│   ├── services/            # API services
│   │   ├── authService.ts
│   │   ├── complaintService.ts
│   │   ├── cloudinaryService.ts
│   │   ├── notificationService.ts
│   │   └── offlineService.ts
│   ├── store/               # Redux state management
│   ├── types/               # TypeScript types
│   └── hooks/               # Custom hooks
├── firestore.rules          # Firestore security rules
├── storage.rules            # Storage security rules
├── App.tsx                  # Entry point
└── .env                     # Environment variables
```

## 🔐 Security Setup

### Firestore Rules

Copy `firestore.rules` to Firebase Console → Firestore → Rules:
- Students can only edit their own complaints before admin assignment
- Admins can view and manage all complaints
- Role-based access control

### Storage Rules

Copy `storage.rules` to Firebase Console → Storage → Rules:
- Max 10MB for images, 50MB for videos
- Only authenticated users can upload
- Users can only access their own media

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## 📱 Building for Production

### Using EAS Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build Android
eas build --platform android --profile production

# Build iOS
eas build --platform ios --profile production
```

## 🚀 Deployment

### GitHub Actions CI/CD

The project includes automated CI/CD (`.github/workflows/ci-cd.yml`):
- Runs tests on every push
- Builds apps on main branch
- Requires GitHub Secrets for env variables

Required secrets:
- `EXPO_TOKEN`
- `FIREBASE_API_KEY`
- `FIREBASE_PROJECT_ID`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_UPLOAD_PRESET`

## 📊 Database Schema

### Users
```typescript
{
  id, email, displayName, role,
  studentId, department, photoURL,
  pushToken, createdAt, updatedAt
}
```

### Complaints
```typescript
{
  id, title, description, category,
  status, isAnonymous, userId,
  media[], location, assignedTo,
  comments[], viewCount,
  createdAt, updatedAt, resolvedAt
}
```

## 🐛 Troubleshooting

**Metro bundler issues:**
```bash
npx expo start --clear
```

**Firebase errors:**
- Check `.env` configuration
- Verify Firestore/Storage are enabled
- Check security rules

**Cloudinary uploads fail:**
- Verify unsigned upload preset
- Check file size limits

## 📞 Support

Open an issue in the repository or contact the development team.

## 🗺️ Roadmap

- [ ] Multi-language support
- [ ] Advanced search
- [ ] PDF export
- [ ] Email notifications
- [ ] Voice notes
- [ ] Photo annotation

## 📄 License

MIT License

---

Built with ❤️ using React Native, Expo, Firebase, and Cloudinary
