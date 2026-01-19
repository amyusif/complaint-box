// Complaints List Screen
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchUserComplaints, resetComplaints } from '../store/slices/complaintsSlice';
import { Complaint, ComplaintStatus } from '../types';

const getStatusColor = (status: ComplaintStatus) => {
  switch (status) {
    case ComplaintStatus.SUBMITTED: return '#FF9500';
    case ComplaintStatus.IN_PROGRESS: return '#007AFF';
    case ComplaintStatus.RESOLVED: return '#34C759';
    case ComplaintStatus.REJECTED: return '#FF3B30';
    default: return '#8E8E93';
  }
};

const getStatusLabel = (status: ComplaintStatus) => {
  switch (status) {
    case ComplaintStatus.SUBMITTED: return 'Submitted';
    case ComplaintStatus.IN_PROGRESS: return 'In Progress';
    case ComplaintStatus.RESOLVED: return 'Resolved';
    case ComplaintStatus.REJECTED: return 'Rejected';
    default: return status;
  }
};

const getCategoryEmoji = (category: string) => {
  const emojiMap: Record<string, string> = { academic: '📚', housing: '🏠', cafeteria: '🍽️', wifi: '📶', transportation: '🚌', facilities: '🏢', safety: '🔒', other: '📝' };
  return emojiMap[category] || '📝';
};

export default function ComplaintsListScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { complaints, isLoading, error, hasMore } = useAppSelector((state) => state.complaints);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    if (user) {
      dispatch(resetComplaints());
      await dispatch(fetchUserComplaints({ userId: user.id }));
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadComplaints();
    setRefreshing(false);
  };

  const loadMore = () => {
    if (hasMore && !isLoading && user) {
      dispatch(fetchUserComplaints({ userId: user.id, loadMore: true }));
    }
  };

  const renderComplaintItem = ({ item }: { item: Complaint }) => (
    <Card onPress={() => router.push(`/complaint/${item.id}`)}>
      <View style={styles.complaintHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryEmoji}>{getCategoryEmoji(item.category)}</Text>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>{item.title}</Text>
      <Text style={[styles.description, { color: isDark ? '#8E8E93' : '#6C6C70' }]} numberOfLines={2}>{item.description}</Text>
      <View style={styles.footer}>
        <Text style={[styles.date, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        {item.comments && item.comments.length > 0 && <Text style={[styles.comments, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>💬 {item.comments.length}</Text>}
      </View>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📋</Text>
      <Text style={[styles.emptyText, { color: isDark ? '#FFFFFF' : '#000000' }]}>No complaints yet</Text>
      <Text style={[styles.emptySubtext, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>
        {error ? 'Pull down to refresh' : 'Submit your first complaint to get started'}
      </Text>
    </View>
  );

  if (isLoading && complaints.length === 0) return <Loading fullScreen text="Loading complaints..." />;
  // Don't show error screen, just show empty state with complaints list
  // This handles Firebase permission errors gracefully

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]}>
      <FlatList
        data={complaints}
        renderItem={renderComplaintItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmptyState}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={isLoading && complaints.length > 0 ? <Loading size="small" /> : null}
      />
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/create-complaint')} activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  complaintHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#007AFF20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryEmoji: { fontSize: 14, marginRight: 4 },
  categoryText: { color: '#007AFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12 },
  comments: { fontSize: 12 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#007AFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  fabIcon: { color: '#FFFFFF', fontSize: 32, fontWeight: '300' },
});
