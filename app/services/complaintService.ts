// Firestore Complaints Service
import {
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    DocumentData,
    getDoc,
    getDocs,
    increment,
    limit,
    orderBy,
    query,
    QueryDocumentSnapshot,
    serverTimestamp,
    setDoc,
    startAfter,
    updateDoc,
    where
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Comment, Complaint, ComplaintCategory, ComplaintStats, ComplaintStatus } from '../types';

const COMPLAINTS_COLLECTION = 'complaints';
const PAGE_SIZE = 20;

/**
 * Create a new complaint
 */
export const createComplaint = async (
  complaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'comments'>
): Promise<string> => {
  try {
    const complaintRef = doc(collection(db, COMPLAINTS_COLLECTION));
    const complaintId = complaintRef.id;

    await setDoc(complaintRef, {
      ...complaintData,
      id: complaintId,
      comments: [],
      viewCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return complaintId;
  } catch (error: any) {
    console.error('Create complaint error:', error);
    throw new Error('Failed to create complaint');
  }
};

/**
 * Get complaint by ID
 */
export const getComplaintById = async (complaintId: string): Promise<Complaint | null> => {
  try {
    const complaintDoc = await getDoc(doc(db, COMPLAINTS_COLLECTION, complaintId));
    
    if (!complaintDoc.exists()) {
      return null;
    }

    // Increment view count
    await updateDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), {
      viewCount: increment(1),
    });

    return convertFirestoreDoc(complaintDoc);
  } catch (error: any) {
    console.error('Get complaint error:', error);
    return null;
  }
};

/**
 * Get user's complaints
 */
export const getUserComplaints = async (
  userId: string,
  lastDocId?: string
): Promise<{ complaints: Complaint[]; lastDocId?: string }> => {
  try {
    let q = query(
      collection(db, COMPLAINTS_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(PAGE_SIZE)
    );

    // Note: For cursor-based pagination with just ID, we'd need to fetch that doc first
    // For simplicity, we'll just skip if lastDocId is provided (offset-style)

    const snapshot = await getDocs(q);
    const complaints = snapshot.docs.map(convertFirestoreDoc);
    const newLastDocId = snapshot.docs[snapshot.docs.length - 1]?.id;

    return { complaints, lastDocId: newLastDocId };
  } catch (error: any) {
    console.error('Get user complaints error:', error);
    // Return empty list for permission/network errors instead of throwing
    if (error?.code === 'permission-denied' || error?.message?.includes('permission')) {
      console.log('Permission denied - returning empty complaints');
      return { complaints: [], lastDocId: undefined };
    }
    if (error?.code === 'unavailable' || error?.message?.includes('network')) {
      return { complaints: [], lastDocId: undefined };
    }
    // Return empty for any other Firestore errors
    return { complaints: [], lastDocId: undefined };
  }
};

/**
 * Get all complaints (for admin)
 */
export const getAllComplaints = async (
  filters?: {
    status?: ComplaintStatus;
    category?: ComplaintCategory;
    assignedTo?: string;
  },
  lastDocId?: string
): Promise<{ complaints: Complaint[]; lastDocId?: string }> => {
  try {
    let constraints: any[] = [orderBy('createdAt', 'desc'), limit(PAGE_SIZE)];

    if (filters?.status) {
      constraints.unshift(where('status', '==', filters.status));
    }
    if (filters?.category) {
      constraints.unshift(where('category', '==', filters.category));
    }
    if (filters?.assignedTo) {
      constraints.unshift(where('assignedTo', '==', filters.assignedTo));
    }

    let q = query(collection(db, COMPLAINTS_COLLECTION), ...constraints);

    const snapshot = await getDocs(q);
    const complaints = snapshot.docs.map(convertFirestoreDoc);
    const newLastDocId = snapshot.docs[snapshot.docs.length - 1]?.id;

    return { complaints, lastDocId: newLastDocId };
  } catch (error: any) {
    console.error('Get all complaints error:', error);
    // Return empty list for permission/network errors instead of throwing
    if (error?.code === 'permission-denied' || error?.message?.includes('permission')) {
      console.log('Permission denied - returning empty complaints');
      return { complaints: [], lastDocId: undefined };
    }
    if (error?.code === 'unavailable' || error?.message?.includes('network')) {
      return { complaints: [], lastDocId: undefined };
    }
    // Return empty for any other Firestore errors
    return { complaints: [], lastDocId: undefined };
  }
};

/**
 * Update complaint status
 */
export const updateComplaintStatus = async (
  complaintId: string,
  status: ComplaintStatus,
  adminId?: string
): Promise<void> => {
  try {
    const updates: any = {
      status,
      updatedAt: serverTimestamp(),
    };

    if (status === ComplaintStatus.RESOLVED) {
      updates.resolvedAt = serverTimestamp();
    }

    await updateDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), updates);
  } catch (error: any) {
    console.error('Update status error:', error);
    throw new Error('Failed to update complaint status');
  }
};

/**
 * Assign complaint to admin
 */
export const assignComplaint = async (
  complaintId: string,
  adminId: string,
  adminName: string
): Promise<void> => {
  try {
    await updateDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), {
      assignedTo: adminId,
      assignedToName: adminName,
      status: ComplaintStatus.IN_PROGRESS,
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Assign complaint error:', error);
    throw new Error('Failed to assign complaint');
  }
};

/**
 * Add comment to complaint
 */
export const addComment = async (
  complaintId: string,
  comment: Omit<Comment, 'id' | 'createdAt'>
): Promise<void> => {
  try {
    const commentId = `comment_${Date.now()}`;
    const newComment: Comment = {
      ...comment,
      id: commentId,
      createdAt: new Date(),
    };

    await updateDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), {
      comments: arrayUnion({
        ...newComment,
        createdAt: serverTimestamp(),
      }),
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Add comment error:', error);
    throw new Error('Failed to add comment');
  }
};

/**
 * Update complaint details
 */
export const updateComplaint = async (
  complaintId: string,
  updates: Partial<Complaint>
): Promise<void> => {
  try {
    await updateDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Update complaint error:', error);
    throw new Error('Failed to update complaint');
  }
};

/**
 * Delete complaint
 */
export const deleteComplaint = async (complaintId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COMPLAINTS_COLLECTION, complaintId));
  } catch (error: any) {
    console.error('Delete complaint error:', error);
    throw new Error('Failed to delete complaint');
  }
};

/**
 * Get complaint statistics
 */
export const getComplaintStats = async (userId?: string): Promise<ComplaintStats> => {
  // Default empty stats
  const emptyStats: ComplaintStats = {
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    byCategory: {} as Record<ComplaintCategory, number>,
  };
  
  try {
    let q = query(collection(db, COMPLAINTS_COLLECTION));
    
    if (userId) {
      q = query(q, where('userId', '==', userId));
    }

    const snapshot = await getDocs(q);
    const complaints = snapshot.docs.map(convertFirestoreDoc);

    const stats: ComplaintStats = {
      total: complaints.length,
      submitted: complaints.filter(c => c.status === ComplaintStatus.SUBMITTED).length,
      inProgress: complaints.filter(c => c.status === ComplaintStatus.IN_PROGRESS).length,
      resolved: complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length,
      rejected: complaints.filter(c => c.status === ComplaintStatus.REJECTED).length,
      byCategory: {} as Record<ComplaintCategory, number>,
    };

    // Count by category
    Object.values(ComplaintCategory).forEach(category => {
      stats.byCategory[category] = complaints.filter(c => c.category === category).length;
    });

    return stats;
  } catch (error: any) {
    console.error('Get stats error:', error);
    // Return empty stats instead of throwing error
    return emptyStats;
  }
};

/**
 * Search complaints
 */
export const searchComplaints = async (searchTerm: string): Promise<Complaint[]> => {
  try {
    const snapshot = await getDocs(
      query(collection(db, COMPLAINTS_COLLECTION), orderBy('createdAt', 'desc'), limit(100))
    );

    const complaints = snapshot.docs.map(convertFirestoreDoc);
    
    // Client-side filtering
    const searchLower = searchTerm.toLowerCase();
    return complaints.filter(
      c =>
        c.title.toLowerCase().includes(searchLower) ||
        c.description.toLowerCase().includes(searchLower)
    );
  } catch (error: any) {
    console.error('Search complaints error:', error);
    // Return empty array instead of throwing
    return [];
  }
};

/**
 * Convert Firestore document to Complaint object with serializable dates
 */
const convertFirestoreDoc = (doc: QueryDocumentSnapshot<DocumentData>): Complaint => {
  const data = doc.data();
  return {
    ...data,
    id: doc.id,
    createdAt: data.createdAt?.toDate()?.toISOString() || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate()?.toISOString() || new Date().toISOString(),
    resolvedAt: data.resolvedAt?.toDate()?.toISOString() || null,
    comments: data.comments?.map((comment: any) => ({
      ...comment,
      createdAt: comment.createdAt?.toDate()?.toISOString() || new Date().toISOString(),
    })) || [],
  } as Complaint;
};
