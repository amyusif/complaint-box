// Type definitions for the Complaints Management System

export enum ComplaintStatus {
  SUBMITTED = 'submitted',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  REJECTED = 'rejected',
}

export enum ComplaintCategory {
  ACADEMIC = 'academic',
  HOUSING = 'housing',
  CAFETERIA = 'cafeteria',
  WIFI = 'wifi',
  TRANSPORTATION = 'transportation',
  FACILITIES = 'facilities',
  SAFETY = 'safety',
  OTHER = 'other',
}

export enum UserRole {
  STUDENT = 'student',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  studentId?: string;
  department?: string;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MediaFile {
  id: string;
  url: string;
  cloudinaryId: string;
  type: 'image' | 'video';
  thumbnailUrl?: string;
  uploadedAt: Date;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  text: string;
  media?: MediaFile[];
  createdAt: string; // ISO string for Redux serialization
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  isAnonymous: boolean;
  userId: string;
  studentId?: string;
  userName?: string;
  userEmail?: string;
  media: MediaFile[];
  location?: Location;
  assignedTo?: string;
  assignedToName?: string;
  comments: Comment[];
  priority?: 'low' | 'medium' | 'high';
  createdAt: string; // ISO string for Redux serialization
  updatedAt: string; // ISO string for Redux serialization
  resolvedAt?: string | null; // ISO string for Redux serialization
  viewCount: number;
}

export interface ComplaintStats {
  total: number;
  submitted: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  byCategory: Record<ComplaintCategory, number>;
}

export interface Notification {
  id: string;
  userId: string;
  complaintId: string;
  title: string;
  body: string;
  type: 'status_change' | 'new_comment' | 'assigned' | 'resolved';
  read: boolean;
  createdAt: Date;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'es' | 'fr';
  notificationsEnabled: boolean;
  emailNotifications: boolean;
}
