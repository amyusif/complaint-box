// Overview Screen - Recent Complaints & Statistics
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchComplaintStats, fetchUserComplaints, resetComplaints } from '../store/slices/complaintsSlice';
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
  const emojiMap: Record<string, string> = { 
    academic: '📚', housing: '🏠', cafeteria: '🍽️', wifi: '📶', 
    transportation: '🚌', facilities: '🏢', safety: '🔒', other: '📝' 
  };
  return emojiMap[category] || '📝';
};

export default function OverviewScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { complaints, stats, isLoading, hasMore } = useAppSelector((state) => state.complaints);
  const [refreshing, setRefreshing] = useState(false);
  const isFetching = React.useRef(false);
  const hasLoaded = React.useRef(false);

  useEffect(() => {
    if (user && !hasLoaded.current) {
      hasLoaded.current = true;
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (isFetching.current || !user) return;
    isFetching.current = true;
    dispatch(resetComplaints());
    dispatch(fetchComplaintStats(user.id));
    await dispatch(fetchUserComplaints({ userId: user.id }));
    isFetching.current = false;
  };

  const onRefresh = async () => {
    setRefreshing(true);
    isFetching.current = false; // Allow refetch
    await loadData();
    setRefreshing(false);
  };

  const loadMore = () => {
    if (hasMore && !isLoading && user && !isFetching.current) {
      dispatch(fetchUserComplaints({ userId: user.id, loadMore: true }));
    }
  };

  const statusData = [
    { label: 'Submitted', value: stats?.submitted || 0, color: '#FF9500' },
    { label: 'In Progress', value: stats?.inProgress || 0, color: '#007AFF' },
    { label: 'Resolved', value: stats?.resolved || 0, color: '#34C759' },
    { label: 'Rejected', value: stats?.rejected || 0, color: '#FF3B30' },
  ];

  const renderComplaintItem = ({ item }: { item: Complaint }) => (
    <Card onPress={() => router.push(`/complaint/${item.id}`)} style={styles.complaintCard}>
      <View style={styles.complaintHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryEmoji}>{getCategoryEmoji(item.category)}</Text>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>
      <Text style={styles.complaintTitle} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={styles.complaintDate}>
        {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </Card>
  );

  const renderEmptyComplaints = () => (
    <View style={styles.emptyComplaints}>
      <Text style={styles.emptyText}>
        No complaints yet
      </Text>
      <TouchableOpacity onPress={() => router.push('/create-complaint')}>
        <Text style={styles.emptyLink}>Lodge your first complaint</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading && !stats && complaints.length === 0) {
    return <Loading fullScreen text="Loading overview..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}
      >
      {/* Stats Summary */}
      <Card style={styles.statsCard}>
        <Text style={styles.sectionTitle}>
          Your Statistics
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.totalStat}>
            <Text style={styles.totalValue}>
              {stats?.total || 0}
            </Text>
            <Text style={styles.totalLabel}>
              Total
            </Text>
          </View>
          <View style={styles.statsGrid}>
            {statusData.map((item) => (
              <View key={item.label} style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: item.color }]} />
                <Text style={styles.statValue}>
                  {item.value}
                </Text>
                <Text style={styles.statLabel}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Card>

      {/* Recent Complaints */}
      <View style={styles.recentSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Recent Complaints
          </Text>
          {complaints.length > 0 && (
            <TouchableOpacity onPress={() => router.push('/(tabs)')}>
              <Text style={styles.viewAllLink}>View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {complaints.length === 0 ? (
          renderEmptyComplaints()
        ) : (
          complaints.slice(0, 5).map((complaint) => (
            <View key={complaint.id}>
              {renderComplaintItem({ item: complaint })}
            </View>
          ))
        )}
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  scrollView: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 16 },
  statsCard: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#FFFFFF' },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  totalStat: { 
    alignItems: 'center', 
    paddingRight: 24, 
    borderRightWidth: 1, 
    borderRightColor: '#E5E5EA',
    marginRight: 16,
  },
  totalValue: { fontSize: 36, fontWeight: 'bold', color: '#FFFFFF' },
  totalLabel: { fontSize: 12, marginTop: 4, color: '#8E8E93' },
  statsGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap' },
  statItem: { width: '50%', paddingVertical: 8, flexDirection: 'row', alignItems: 'center' },
  statDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statValue: { fontSize: 16, fontWeight: '600', marginRight: 4, color: '#FFFFFF' },
  statLabel: { fontSize: 11, color: '#8E8E93' },
  recentSection: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  viewAllLink: { color: '#007AFF', fontSize: 14, fontWeight: '600' },
  complaintCard: { marginBottom: 12 },
  complaintHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#007AFF20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryEmoji: { fontSize: 12, marginRight: 4 },
  categoryText: { color: '#007AFF', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '600' },
  complaintTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4, color: '#FFFFFF' },
  complaintDate: { fontSize: 12, color: '#8E8E93' },
  emptyComplaints: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 14, marginBottom: 8, color: '#8E8E93' },
  emptyLink: { color: '#007AFF', fontSize: 14, fontWeight: '600' },
});
