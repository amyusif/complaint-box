// Custom Authentication Service using Firestore users table
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User, UserRole } from '../types';

const AUTH_STORAGE_KEY = '@complaints_auth_user';

/**
 * Simple hash function for password (in production, use bcrypt on server)
 * This is a basic implementation - in real app, use proper server-side hashing
 */
const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  // Add salt and convert to string
  return `hashed_${Math.abs(hash).toString(16)}_${password.length}`;
};

/**
 * Verify password against stored hash
 */
const verifyPassword = (password: string, storedHash: string): boolean => {
  return hashPassword(password) === storedHash;
};

/**
 * Register a new user
 */
export const registerUser = async (
  studentId: string,
  password: string,
  displayName: string,
  email?: string,
  department?: string
): Promise<User> => {
  try {
    // Check if student ID already exists
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      throw new Error('Student ID is already registered');
    }

    // Generate unique ID
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create user document in Firestore
    const userData: User = {
      id: userId,
      email: email || `${studentId}@student.edu`,
      displayName,
      role: UserRole.STUDENT,
      studentId,
      department,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, 'users', userId), {
      ...userData,
      passwordHash: hashPassword(password),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Save to local storage
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));

    return userData;
  } catch (error: any) {
    console.error('Registration error:', error);
    throw new Error(error.message || 'Failed to register');
  }
};

/**
 * Sign in user with Student ID and password
 */
export const loginUser = async (studentId: string, password: string): Promise<User> => {
  try {
    // Find user by student ID
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('No account found with this Student ID');
    }

    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    // Verify password
    if (!verifyPassword(password, userData.passwordHash)) {
      throw new Error('Incorrect password');
    }

    const user: User = {
      id: userDoc.id,
      email: userData.email,
      displayName: userData.displayName,
      role: userData.role,
      studentId: userData.studentId,
      department: userData.department,
      photoURL: userData.photoURL,
      createdAt: userData.createdAt?.toDate?.() || new Date(),
      updatedAt: userData.updatedAt?.toDate?.() || new Date(),
    };

    // Save to local storage
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));

    return user;
  } catch (error: any) {
    console.error('Login error:', error);
    throw new Error(error.message || 'Failed to sign in');
  }
};

/**
 * Sign out current user
 */
export const logoutUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (error: any) {
    console.error('Logout error:', error);
    throw new Error('Failed to sign out');
  }
};

/**
 * Get stored user from AsyncStorage
 */
export const getStoredUser = async (): Promise<User | null> => {
  try {
    const userData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  } catch (error) {
    console.error('Get stored user error:', error);
    return null;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  userId: string,
  updates: Partial<User>
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });

    // Update local storage
    const storedUser = await getStoredUser();
    if (storedUser && storedUser.id === userId) {
      await AsyncStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ ...storedUser, ...updates })
      );
    }
  } catch (error: any) {
    console.error('Profile update error:', error);
    throw new Error('Failed to update profile');
  }
};

/**
 * Get current user data from Firestore
 */
export const getCurrentUserData = async (userId: string): Promise<User | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      return null;
    }
    const data = userDoc.data();
    return {
      id: userDoc.id,
      email: data.email,
      displayName: data.displayName,
      role: data.role,
      studentId: data.studentId,
      department: data.department,
      photoURL: data.photoURL,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      updatedAt: data.updatedAt?.toDate?.() || new Date(),
    };
  } catch (error: any) {
    console.error('Get user data error:', error);
    return null;
  }
};

/**
 * Update user password
 */
export const updateUserPassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      throw new Error('User not found');
    }

    const userData = userDoc.data();

    // Verify current password
    if (!verifyPassword(currentPassword, userData.passwordHash)) {
      throw new Error('Current password is incorrect');
    }

    // Update password
    await updateDoc(doc(db, 'users', userId), {
      passwordHash: hashPassword(newPassword),
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Password update error:', error);
    throw new Error(error.message || 'Failed to update password');
  }
};

/**
 * Reset password (for forgot password - sets to student ID as temporary password)
 */
export const resetPassword = async (studentId: string): Promise<void> => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error('No account found with this Student ID');
    }

    const userDoc = querySnapshot.docs[0];

    // Set password to student ID (user should change after login)
    await updateDoc(doc(db, 'users', userDoc.id), {
      passwordHash: hashPassword(studentId),
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Password reset error:', error);
    throw new Error(error.message || 'Failed to reset password');
  }
};

/**
 * Seed test users - creates dev admin and student test accounts
 */
export const seedDevUser = async (): Promise<void> => {
  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Firestore timeout')), 5000);
    });

    const usersRef = collection(db, 'users');

    // Define test users
    const testUsers = [
      {
        id: 'dev_user_001',
        studentId: 'dev',
        email: 'dev@dev.com',
        displayName: 'Developer',
        role: UserRole.SUPER_ADMIN,
        department: 'Administration',
        password: 'pass',
      },
      {
        id: 'student_user_001',
        studentId: '0211000322',
        email: 'student@university.edu',
        displayName: 'Test Student',
        role: UserRole.STUDENT,
        department: 'Computer Science',
        password: 'student123',
      },
    ];

    for (const testUser of testUsers) {
      // Check if user already exists
      const q = query(usersRef, where('studentId', '==', testUser.studentId));
      
      const querySnapshot = await Promise.race([
        getDocs(q),
        timeoutPromise,
      ]) as any;

      if (!querySnapshot.empty) {
        console.log(`User ${testUser.studentId} already exists`);
        continue;
      }

      const userData = {
        id: testUser.id,
        email: testUser.email,
        displayName: testUser.displayName,
        role: testUser.role,
        studentId: testUser.studentId,
        department: testUser.department,
        passwordHash: hashPassword(testUser.password),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', testUser.id), userData);
      console.log(`User ${testUser.studentId} created successfully`);
    }
  } catch (error: any) {
    console.log('User seeding skipped:', error.message);
  }
};
