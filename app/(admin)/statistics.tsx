// Statistics Screen (for admin) - uses Dashboard logic
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { Loading } from '../components/Loading';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { fetchComplaintStats } from '../store/slices/complaintsSlice';

const { width } = Dimensions.get('window');

export default function StatisticsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { stats, isLoading } = useAppSelector((state) => state.complaints);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => { loadStats(); }, [user]);

  const loadStats = () => {
    if (user) dispatch(fetchComplaintStats(undefined));
  };

  const onRefresh = async () => { setRefreshing(true); loadStats(); setRefreshing(false); };

  if (isLoading && !stats) return <Loading fullScreen text="Loading statistics..." />;

  const statusData = [
    { label: 'Submitted', value: stats?.submitted || 0, color: '#FF9500' },
    { label: 'In Progress', value: stats?.inProgress || 0, color: '#007AFF' },
    { label: 'Resolved', value: stats?.resolved || 0, color: '#34C759' },
    { label: 'Rejected', value: stats?.rejected || 0, color: '#FF3B30' },
  ];

  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory).map(([key, value]) => ({ label: key.charAt(0).toUpperCase() + key.slice(1), value: value as number }))
    : [];

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}>
      <Text style={[styles.greeting, { color: isDark ? '#FFFFFF' : '#000000' }]}>Admin Statistics 📊</Text>
      <Card style={styles.totalCard}>
        <Text style={[styles.totalLabel, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Total Complaints</Text>
        <Text style={[styles.totalValue, { color: isDark ? '#FFFFFF' : '#000000' }]}>{stats?.total || 0}</Text>
      </Card>
      <Card>
        <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>Status Overview</Text>
        <View style={styles.statsGrid}>
          {statusData.map((item) => (
            <View key={item.label} style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: item.color }]} />
              <View style={styles.statContent}>
                <Text style={[styles.statValue, { color: isDark ? '#FFFFFF' : '#000000' }]}>{item.value}</Text>
                <Text style={[styles.statLabel, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{item.label}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>
      {categoryData.length > 0 && (
        <Card>
          <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>By Category</Text>
          {categoryData.map((item) => {
            const percentage = stats?.total ? (item.value / stats.total) * 100 : 0;
            return (
              <View key={item.label} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <Text style={[styles.categoryLabel, { color: isDark ? '#FFFFFF' : '#000000' }]}>{item.label}</Text>
                  <Text style={[styles.categoryValue, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{item.value}</Text>
                </View>
                <View style={[styles.progressBar, { backgroundColor: isDark ? '#1C1C1E' : '#E5E5EA' }]}>
                  <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: '#007AFF' }]} />
                </View>
              </View>
            );
          })}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  greeting: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  totalCard: { alignItems: 'center', paddingVertical: 24, marginBottom: 16 },
  totalLabel: { fontSize: 14, marginBottom: 8 },
  totalValue: { fontSize: 48, fontWeight: 'bold' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 },
  statItem: { width: '50%', padding: 8, flexDirection: 'row', alignItems: 'center' },
  statDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  statContent: { flex: 1 },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 12 },
  categoryItem: { marginBottom: 16 },
  categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  categoryLabel: { fontSize: 14, fontWeight: '600' },
  categoryValue: { fontSize: 14 },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%' },
});
