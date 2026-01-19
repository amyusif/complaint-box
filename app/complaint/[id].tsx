// Complaint Detail Screen
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { addComment, fetchComplaintById } from '../store/slices/complaintsSlice';
import { ComplaintStatus } from '../types';

export default function ComplaintDetailScreen() {
  const params = useLocalSearchParams();
  const complaintId = params.id as string;
  const dispatch = useAppDispatch();
  const { currentComplaint: complaint, isLoading, error } = useAppSelector((state) => state.complaints);
  const { user } = useAppSelector((state) => state.auth);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [commentText, setCommentText] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);

  useEffect(() => { loadComplaint(); }, [complaintId]);

  const loadComplaint = () => { dispatch(fetchComplaintById(complaintId)); };

  const handleAddComment = async () => {
    if (!commentText.trim() || !user || !complaint) return;
    setIsAddingComment(true);
    try {
      await dispatch(addComment({ complaintId: complaint.id, comment: { userId: user.id, userName: user.displayName, userRole: user.role, text: commentText, media: [] } }));
      setCommentText('');
      Alert.alert('Success', 'Comment added successfully');
      loadComplaint();
    } catch { Alert.alert('Error', 'Failed to add comment'); }
    finally { setIsAddingComment(false); }
  };

  const getStatusColor = (status: ComplaintStatus) => {
    switch (status) {
      case ComplaintStatus.SUBMITTED: return '#FF9500';
      case ComplaintStatus.IN_PROGRESS: return '#007AFF';
      case ComplaintStatus.RESOLVED: return '#34C759';
      case ComplaintStatus.REJECTED: return '#FF3B30';
      default: return '#8E8E93';
    }
  };

  const getStatusLabel = (status: ComplaintStatus) => status.replace('_', ' ').toUpperCase();

  if (isLoading && !complaint) return <Loading fullScreen text="Loading complaint..." />;
  if (error && !complaint) return <ErrorMessage message={error} onRetry={loadComplaint} />;
  if (!complaint) return <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]}><ErrorMessage message="Complaint not found" /></View>;

  return (
    <>
      <Stack.Screen options={{ title: 'Complaint Details' }} />
      <View style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Card>
            <View style={[styles.statusBanner, { backgroundColor: getStatusColor(complaint.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(complaint.status) }]}>Status: {getStatusLabel(complaint.status)}</Text>
            </View>
          </Card>
          <Card>
            <View style={styles.header}>
              <Text style={[styles.category, { color: '#007AFF' }]}>{complaint.category.toUpperCase()}</Text>
              <Text style={[styles.date, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{new Date(complaint.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>{complaint.title}</Text>
            <Text style={[styles.description, { color: isDark ? '#FFFFFF' : '#000000' }]}>{complaint.description}</Text>
            {complaint.isAnonymous ? <View style={styles.anonymousBadge}><Text style={styles.anonymousText}>🔒 Anonymous</Text></View> : <Text style={[styles.submitter, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Submitted by: {complaint.userName}</Text>}
            {complaint.assignedToName && <Text style={[styles.assigned, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Assigned to: {complaint.assignedToName}</Text>}
          </Card>
          {complaint.media && complaint.media.length > 0 && (
            <Card>
              <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>Attachments</Text>
              <View style={styles.mediaGrid}>{complaint.media.map((media) => <Image key={media.id} source={{ uri: media.url }} style={styles.mediaImage} resizeMode="cover" />)}</View>
            </Card>
          )}
          {complaint.location && (
            <Card>
              <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>Location</Text>
              <Text style={[styles.location, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>📍 Lat: {complaint.location.latitude.toFixed(6)}, Lng: {complaint.location.longitude.toFixed(6)}</Text>
            </Card>
          )}
          <Card>
            <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>Comments ({complaint.comments?.length || 0})</Text>
            {complaint.comments && complaint.comments.length > 0 && (
              <View style={styles.commentsList}>
                {complaint.comments.map((comment) => (
                  <View key={comment.id} style={[styles.comment, { backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7' }]}>
                    <View style={styles.commentHeader}>
                      <Text style={[styles.commentAuthor, { color: isDark ? '#FFFFFF' : '#000000' }]}>{comment.userName}</Text>
                      <Text style={[styles.commentRole, { color: '#007AFF' }]}>{comment.userRole}</Text>
                    </View>
                    <Text style={[styles.commentText, { color: isDark ? '#FFFFFF' : '#000000' }]}>{comment.text}</Text>
                    <Text style={[styles.commentDate, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{new Date(comment.createdAt).toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.addComment}>
              <TextInput style={[styles.commentInput, { backgroundColor: isDark ? '#1C1C1E' : '#F2F2F7', color: isDark ? '#FFFFFF' : '#000000' }]} placeholder="Add a comment..." placeholderTextColor={isDark ? '#8E8E93' : '#C7C7CC'} value={commentText} onChangeText={setCommentText} multiline />
              <Button title="Post" onPress={handleAddComment} size="small" disabled={!commentText.trim() || isAddingComment} loading={isAddingComment} style={styles.postButton} />
            </View>
          </Card>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  statusBanner: { padding: 12, borderRadius: 8, alignItems: 'center' },
  statusText: { fontSize: 16, fontWeight: 'bold' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  category: { fontSize: 12, fontWeight: '700' },
  date: { fontSize: 12 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  description: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  anonymousBadge: { alignSelf: 'flex-start', backgroundColor: '#FF9500', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, marginTop: 8 },
  anonymousText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  submitter: { fontSize: 14, marginTop: 8 },
  assigned: { fontSize: 14, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  mediaGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  mediaImage: { width: '48%', height: 150, margin: '1%', borderRadius: 8 },
  location: { fontSize: 14 },
  commentsList: { marginBottom: 16 },
  comment: { padding: 12, borderRadius: 8, marginBottom: 8 },
  commentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  commentAuthor: { fontSize: 14, fontWeight: '600' },
  commentRole: { fontSize: 12, fontWeight: '600' },
  commentText: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  commentDate: { fontSize: 11 },
  addComment: { marginTop: 8 },
  commentInput: { padding: 12, borderRadius: 8, minHeight: 80, textAlignVertical: 'top', marginBottom: 8 },
  postButton: { alignSelf: 'flex-end' },
});
