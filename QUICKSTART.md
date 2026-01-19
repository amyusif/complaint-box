# Quick Start Guide

## ⚡ Get Started in 5 Minutes

### 1. Configure Cloudinary (Required)

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your credentials from Dashboard
3. Create an unsigned upload preset:
   - Settings → Upload → Upload presets
   - Click "Add upload preset"
   - Mode: **Unsigned**
   - Name: `complaints_upload`

4. Update `.env`:
```env
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_API_KEY=your_api_key
EXPO_PUBLIC_CLOUDINARY_API_SECRET=your_api_secret
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=complaints_upload
```

### 2. Deploy Firebase Rules

**Firestore Rules:**
1. Firebase Console → Firestore → Rules
2. Copy content from `firestore.rules`
3. Click "Publish"

**Storage Rules:**
1. Firebase Console → Storage → Rules
2. Copy content from `storage.rules`
3. Click "Publish"

### 3. Start the App

```bash
npm start
```

### 4. Create First Admin

1. Register a normal user account
2. Go to Firebase Console → Firestore
3. Find your user in the `users` collection
4. Edit the document and change:
   ```javascript
   role: "admin"  // or "super_admin"
   ```

### 5. Test Features

✅ Register/Login
✅ Create a complaint
✅ Upload photos
✅ Add comments
✅ Check dashboard
✅ (Admin) View all complaints

## 🔑 Default Test User

After creating an admin user, you can use these credentials for testing:
- **Student:** Any registered email
- **Admin:** User with role changed to "admin"

## 📱 Testing on Devices

**iOS Simulator:**
```bash
npm run ios
```

**Android Emulator:**
```bash
npm run android
```

**Physical Device:**
1. Install Expo Go app
2. Scan QR code from terminal
3. App will load on your device

## 🐛 Quick Troubleshooting

**"Module not found":**
```bash
npm install
npx expo start --clear
```

**Firebase errors:**
- Check `.env` file exists
- Verify Firebase config is correct
- Ensure Firestore/Storage are enabled

**Cloudinary upload fails:**
- Check upload preset is "unsigned"
- Verify cloud name is correct
- Check file size limits

## 📞 Need Help?

Check [README.md](README.md) for detailed documentation or [SETUP_COMPLETE.md](SETUP_COMPLETE.md) for complete feature list.

---

**🎉 You're all set! Happy coding!**
