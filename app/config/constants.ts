// App Constants
export const APP_NAME = 'Campus Complaints';
export const APP_VERSION = '1.0.0';

// API Endpoints (if using custom backend)
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

// Pagination
export const ITEMS_PER_PAGE = 20;

// File Upload Limits
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_MEDIA_FILES = 5;

// Timeouts
export const REQUEST_TIMEOUT = 30000; // 30 seconds
export const REFRESH_INTERVAL = 60000; // 1 minute

// Cache Duration
export const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Complaint Categories
export const COMPLAINT_CATEGORIES = [
  { value: 'academic', label: 'Academic', emoji: '📚' },
  { value: 'housing', label: 'Housing', emoji: '🏠' },
  { value: 'cafeteria', label: 'Cafeteria', emoji: '🍽️' },
  { value: 'wifi', label: 'Wi-Fi', emoji: '📶' },
  { value: 'transportation', label: 'Transportation', emoji: '🚌' },
  { value: 'facilities', label: 'Facilities', emoji: '🏢' },
  { value: 'safety', label: 'Safety', emoji: '🔒' },
  { value: 'other', label: 'Other', emoji: '📝' },
] as const;

// Status Colors
export const STATUS_COLORS = {
  submitted: '#FF9500',
  in_progress: '#007AFF',
  resolved: '#34C759',
  rejected: '#FF3B30',
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  low: '#34C759',
  medium: '#FF9500',
  high: '#FF3B30',
} as const;

// Support Contact
export const SUPPORT_EMAIL = 'support@campuscomplaints.com';
export const SUPPORT_PHONE = '+1-234-567-8900';

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  AUTH_ERROR: 'Authentication failed. Please try again.',
  PERMISSION_ERROR: 'Permission denied. Please enable required permissions.',
  UPLOAD_ERROR: 'Failed to upload file. Please try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  COMPLAINT_CREATED: 'Complaint submitted successfully!',
  COMPLAINT_UPDATED: 'Complaint updated successfully!',
  COMMENT_ADDED: 'Comment added successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_RESET: 'Password reset email sent!',
} as const;
