// Complaints Slice - Redux state management for complaints
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as complaintService from '../../services/complaintService';
import { Comment, Complaint, ComplaintCategory, ComplaintStats, ComplaintStatus } from '../../types';

interface ComplaintsState {
  complaints: Complaint[];
  currentComplaint: Complaint | null;
  stats: ComplaintStats | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  hasMore: boolean;
  lastDocId: string | null;
}

const initialState: ComplaintsState = {
  complaints: [],
  currentComplaint: null,
  stats: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
  hasMore: true,
  lastDocId: null,
};

// Async thunks
export const createComplaint = createAsyncThunk(
  'complaints/create',
  async (
    complaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'comments'>,
    { rejectWithValue }
  ) => {
    try {
      const complaintId = await complaintService.createComplaint(complaintData);
      return complaintId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchComplaintById = createAsyncThunk(
  'complaints/fetchById',
  async (complaintId: string, { rejectWithValue }) => {
    try {
      const complaint = await complaintService.getComplaintById(complaintId);
      if (!complaint) {
        throw new Error('Complaint not found');
      }
      return complaint;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUserComplaints = createAsyncThunk(
  'complaints/fetchUserComplaints',
  async (data: { userId: string; loadMore?: boolean }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { complaints: ComplaintsState };
      const lastDocId = data.loadMore ? state.complaints.lastDocId : undefined;
      
      const result = await complaintService.getUserComplaints(data.userId, lastDocId || undefined);
      return { ...result, loadMore: data.loadMore };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAllComplaints = createAsyncThunk(
  'complaints/fetchAll',
  async (
    data: {
      filters?: {
        status?: ComplaintStatus;
        category?: ComplaintCategory;
        assignedTo?: string;
      };
      loadMore?: boolean;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as { complaints: ComplaintsState };
      const lastDocId = data.loadMore ? state.complaints.lastDocId : undefined;
      
      const result = await complaintService.getAllComplaints(data.filters, lastDocId || undefined);
      return { ...result, loadMore: data.loadMore };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateComplaintStatus = createAsyncThunk(
  'complaints/updateStatus',
  async (
    data: { complaintId: string; status: ComplaintStatus; adminId?: string },
    { rejectWithValue }
  ) => {
    try {
      await complaintService.updateComplaintStatus(data.complaintId, data.status, data.adminId);
      return { complaintId: data.complaintId, status: data.status };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const assignComplaint = createAsyncThunk(
  'complaints/assign',
  async (
    data: { complaintId: string; adminId: string; adminName: string },
    { rejectWithValue }
  ) => {
    try {
      await complaintService.assignComplaint(data.complaintId, data.adminId, data.adminName);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const addComment = createAsyncThunk(
  'complaints/addComment',
  async (
    data: { complaintId: string; comment: Omit<Comment, 'id' | 'createdAt'> },
    { rejectWithValue }
  ) => {
    try {
      await complaintService.addComment(data.complaintId, data.comment);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchComplaintStats = createAsyncThunk(
  'complaints/fetchStats',
  async (userId: string | undefined, { rejectWithValue }) => {
    try {
      const stats = await complaintService.getComplaintStats(userId);
      return stats;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchComplaints = createAsyncThunk(
  'complaints/search',
  async (searchTerm: string, { rejectWithValue }) => {
    try {
      const complaints = await complaintService.searchComplaints(searchTerm);
      return complaints;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const complaintsSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentComplaint: (state) => {
      state.currentComplaint = null;
    },
    resetComplaints: (state) => {
      state.complaints = [];
      state.lastDocId = null;
      state.hasMore = true;
    },
  },
  extraReducers: (builder) => {
    // Create Complaint
    builder
      .addCase(createComplaint.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createComplaint.fulfilled, (state) => {
        state.isSubmitting = false;
      })
      .addCase(createComplaint.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload as string;
      });

    // Fetch Complaint By ID
    builder
      .addCase(fetchComplaintById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchComplaintById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentComplaint = action.payload;
      })
      .addCase(fetchComplaintById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch User Complaints
    builder
      .addCase(fetchUserComplaints.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserComplaints.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.loadMore) {
          // Filter out duplicates when loading more
          const existingIds = new Set(state.complaints.map(c => c.id));
          const newComplaints = action.payload.complaints.filter(c => !existingIds.has(c.id));
          state.complaints = [...state.complaints, ...newComplaints];
        } else {
          state.complaints = action.payload.complaints;
        }
        state.lastDocId = action.payload.lastDocId || null;
        state.hasMore = action.payload.complaints.length > 0;
      })
      .addCase(fetchUserComplaints.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch All Complaints
    builder
      .addCase(fetchAllComplaints.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllComplaints.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.loadMore) {
          // Filter out duplicates when loading more
          const existingIds = new Set(state.complaints.map(c => c.id));
          const newComplaints = action.payload.complaints.filter(c => !existingIds.has(c.id));
          state.complaints = [...state.complaints, ...newComplaints];
        } else {
          state.complaints = action.payload.complaints;
        }
        state.lastDocId = action.payload.lastDocId || null;
        state.hasMore = action.payload.complaints.length > 0;
      })
      .addCase(fetchAllComplaints.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Status
    builder
      .addCase(updateComplaintStatus.fulfilled, (state, action) => {
        const index = state.complaints.findIndex(c => c.id === action.payload.complaintId);
        if (index !== -1) {
          state.complaints[index].status = action.payload.status;
        }
        if (state.currentComplaint?.id === action.payload.complaintId) {
          state.currentComplaint.status = action.payload.status;
        }
      });

    // Assign Complaint
    builder
      .addCase(assignComplaint.fulfilled, (state, action) => {
        const index = state.complaints.findIndex(c => c.id === action.payload.complaintId);
        if (index !== -1) {
          state.complaints[index].assignedTo = action.payload.adminId;
          state.complaints[index].assignedToName = action.payload.adminName;
          state.complaints[index].status = ComplaintStatus.IN_PROGRESS;
        }
      });

    // Fetch Stats
    builder
      .addCase(fetchComplaintStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchComplaintStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchComplaintStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Search
    builder
      .addCase(searchComplaints.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(searchComplaints.fulfilled, (state, action) => {
        state.isLoading = false;
        state.complaints = action.payload;
      })
      .addCase(searchComplaints.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentComplaint, resetComplaints } = complaintsSlice.actions;
export default complaintsSlice.reducer;
