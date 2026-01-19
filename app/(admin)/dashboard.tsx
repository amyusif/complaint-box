// Admin Dashboard Screen
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchAllComplaints, resetComplaints, updateComplaintStatus } from '../store/slices/complaintsSlice';
import { Complaint, ComplaintStatus } from '../types';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { complaints, isLoading, hasMore } = useAppSelector((state) => state.complaints);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedFilter, setSelectedFilter] = React.useState<ComplaintStatus | 'all'>('all');
  const [refreshing, setRefreshing] = React.useState(false);
  const isFetching = React.useRef(false);

  useEffect(() => { 
    if (!isFetching.current) {
      loadComplaints();
    }
  }, [selectedFilter]);

  const loadComplaints = async () => {
    if (isFetching.current) return;
    isFetching.current = true;
    dispatch(resetComplaints());
    await dispatch(fetchAllComplaints({ filters: selectedFilter === 'all' ? undefined : { status: selectedFilter } }));
    isFetching.current = false;
  };

  const onRefresh = async () => { 
    setRefreshing(true); 
    await loadComplaints(); 
    setRefreshing(false); 
  };

  const loadMore = () => {
    if (hasMore && !isLoading) {
      dispatch(fetchAllComplaints({ filters: selectedFilter === 'all' ? undefined : { status: selectedFilter }, loadMore: true }));
    }
  };

  const handleStatusUpdate = async (complaintId: string, newStatus: ComplaintStatus) => {
    await dispatch(updateComplaintStatus({ complaintId, status: newStatus }));
  };

  const filters = [
    { label: 'All', value: 'all' as const },
    { label: 'Submitted', value: ComplaintStatus.SUBMITTED },
    { label: 'In Progress', value: ComplaintStatus.IN_PROGRESS },
    { label: 'Resolved', value: ComplaintStatus.RESOLVED },
  ];

  const renderComplaintItem = ({ item }: { item: Complaint }) => (
    <Card onPress={() => router.push(`/complaint/${item.id}`)}>
      <View style={styles.complaintHeader}>
        <Text style={[styles.complaintId, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>#{item.id.slice(0, 8)}</Text>
        <Text style={[styles.category, { color: '#007AFF' }]}>{item.category.toUpperCase()}</Text>
      </View>
      <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>{item.title}</Text>
      <Text style={[styles.description, { color: isDark ? '#8E8E93' : '#6C6C70' }]} numberOfLines={2}>{item.description}</Text>
      <View style={styles.footer}>
        <Text style={[styles.submitter, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{item.isAnonymous ? 'Anonymous' : item.userName}</Text>
        <Text style={[styles.date, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      <View style={styles.actions}>
        {item.status === ComplaintStatus.SUBMITTED && (
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#007AFF' }]} onPress={() => handleStatusUpdate(item.id, ComplaintStatus.IN_PROGRESS)}>
            <Text style={styles.actionText}>Start</Text>
          </TouchableOpacity>
        )}
        {item.status === ComplaintStatus.IN_PROGRESS && (
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#34C759' }]} onPress={() => handleStatusUpdate(item.id, ComplaintStatus.RESOLVED)}>
            <Text style={styles.actionText}>Resolve</Text>
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer} contentContainerStyle={styles.filtersContent}>
        {filters.map((filter) => (
          <TouchableOpacity key={filter.value} style={[styles.filterButton, { backgroundColor: selectedFilter === filter.value ? '#007AFF' : isDark ? '#1C1C1E' : '#FFFFFF' }]} onPress={() => setSelectedFilter(filter.value)}>
            <Text style={[styles.filterText, { color: selectedFilter === filter.value ? '#FFFFFF' : isDark ? '#FFFFFF' : '#000000' }]}>{filter.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {isLoading && complaints.length === 0 ? (
        <Loading fullScreen text="Loading complaints..." />
      ) : (
        <FlatList
          data={complaints}
          renderItem={renderComplaintItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isLoading && complaints.length > 0 ? <Loading size="small" /> : null}
          ListEmptyComponent={<View style={styles.emptyState}><Text style={styles.emptyEmoji}>📋</Text><Text style={[styles.emptyText, { color: isDark ? '#FFFFFF' : '#000000' }]}>No complaints found</Text></View>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filtersContainer: { maxHeight: 60 },
  filtersContent: { padding: 16, paddingBottom: 8 },
  filterButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  filterText: { fontSize: 14, fontWeight: '600' },
  list: { padding: 16, paddingTop: 8 },
  complaintHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  complaintId: { fontSize: 12, fontFamily: 'monospace' },
  category: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  submitter: { fontSize: 12 },
  date: { fontSize: 12 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  actionButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, marginLeft: 8 },
  actionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '600' },
});
