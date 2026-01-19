// Main Complaints Screen - Lodge New Complaints
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../store';

export default function ComplaintsScreen() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);
  const firstName = user?.displayName?.split(' ')[0] || 'Student';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
      {/* Welcome Message */}
      <View style={styles.welcomeSection}>
        <Text style={styles.greeting}>
          Welcome back, {firstName}! 👋
        </Text>
        <Text style={styles.subtitle}>
          Have something to report? We're here to help.
        </Text>
      </View>

      {/* Add Complaint Card */}
      <TouchableOpacity
        style={styles.addComplaintCard}
        onPress={() => router.push('/create-complaint')}
        activeOpacity={0.7}
      >
        <View style={styles.dashedBorder}>
          <View style={styles.plusIconContainer}>
            <Text style={styles.plusIcon}>+</Text>
          </View>
          <Text style={styles.addTitle}>
            Lodge a Complaint
          </Text>
          <Text style={styles.addSubtitle}>
            Tap here to submit a new complaint
          </Text>
        </View>
      </TouchableOpacity>

      {/* Info Cards */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>
          How it works
        </Text>
        
        <View style={styles.infoCard}>
          <Text style={styles.infoEmoji}>📝</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Submit Your Complaint
            </Text>
            <Text style={styles.infoText}>
              Describe your issue and attach photos if needed
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoEmoji}>👀</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Admin Reviews
            </Text>
            <Text style={styles.infoText}>
              Your complaint will be reviewed by the administration
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoEmoji}>✅</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Get Resolution
            </Text>
            <Text style={styles.infoText}>
              Track progress and receive updates on your complaint
            </Text>
          </View>
        </View>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  scrollView: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 20 },
  welcomeSection: { marginBottom: 32, paddingTop: 25 },
  greeting: { fontSize: 28, fontWeight: 'bold', marginBottom: 8, color: '#FFFFFF' },
  subtitle: { fontSize: 16, lineHeight: 22, color: '#8E8E93' },
  addComplaintCard: {
    backgroundColor: '#1C1C1E',
    borderColor: '#38383A',
    borderRadius: 16,
    padding: 8,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dashedBorder: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  plusIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2C2C2E',
    marginBottom: 16,
  },
  plusIcon: {
    color: '#007AFF',
    fontSize: 48,
    fontWeight: '300',
  },
  addTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#FFFFFF',
  },
  addSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#8E8E93',
  },
  infoSection: { marginTop: 8 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    color: '#FFFFFF',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#1C1C1E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#FFFFFF',
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#8E8E93',
  },
});
