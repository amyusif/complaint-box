// Cloudinary Configuration
export const cloudinaryConfig = {
  cloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY || '',
  apiSecret: process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET || '',
  uploadPreset: process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'complaints_upload',
};

export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/upload`;

export const CLOUDINARY_FOLDERS = {
  COMPLAINTS: 'complaints',
  PROFILES: 'profiles',
  ADMIN_RESPONSES: 'admin_responses',
};
