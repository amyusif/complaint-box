// Profile Screen
import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useAppDispatch, useAppSelector } from '../store';
import { logout } from '../store/slices/authSlice';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await dispatch(logout()); } },
    ]);
  };

  const menuItems = [
    { title: 'Edit Profile', icon: '👤', onPress: () => Alert.alert('Coming Soon', 'Profile editing will be available soon') },
    { title: 'Change Password', icon: '🔒', onPress: () => Alert.alert('Coming Soon', 'Password change will be available soon') },
    { title: 'Language', icon: '🌐', subtitle: 'English', onPress: () => Alert.alert('Coming Soon', 'Language selection will be available soon') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.displayName?.charAt(0).toUpperCase() || 'U'}</Text>
        </View>
        <Text style={styles.userName}>{user?.displayName}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        {user?.studentId && <Text style={styles.studentId}>Student ID: {user.studentId}</Text>}
        {user?.department && <Text style={styles.department}>{user.department}</Text>}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingIcon}>🔔</Text>
            <Text style={styles.settingText}>Push Notifications</Text>
          </View>
          <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: '#E5E5EA', true: '#34C759' }} thumbColor="#FFFFFF" />
        </View>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={[styles.menuItem, index > 0 && styles.menuItemBorder]} onPress={item.onPress}>
            <View style={styles.menuLeft}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <View>
                <Text style={styles.menuText}>{item.title}</Text>
                {item.subtitle && <Text style={styles.menuSubtitle}>{item.subtitle}</Text>}
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>About</Text>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>ℹ️</Text>
            <Text style={styles.menuText}>App Version</Text>
          </View>
          <Text style={styles.version}>1.0.0</Text>
        </TouchableOpacity>
      </Card>

      <Button title="Logout" onPress={handleLogout} variant="danger" style={styles.logoutButton} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  scrollView: { flex: 1, backgroundColor: '#000000' },
  content: { padding: 16 },
  userCard: { alignItems: 'center', paddingVertical: 24, marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#007AFF', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },
  userName: { fontSize: 24, fontWeight: 'bold', marginBottom: 4, color: '#FFFFFF' },
  userEmail: { fontSize: 14, marginBottom: 4, color: '#8E8E93' },
  studentId: { fontSize: 12, marginBottom: 2, color: '#8E8E93' },
  department: { fontSize: 12, color: '#8E8E93' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: '#FFFFFF' },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  settingInfo: { flexDirection: 'row', alignItems: 'center' },
  settingIcon: { fontSize: 20, marginRight: 12 },
  settingText: { fontSize: 16, color: '#FFFFFF' },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  menuItemBorder: { borderTopWidth: 1, borderTopColor: '#38383A' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  menuIcon: { fontSize: 20, marginRight: 12 },
  menuText: { fontSize: 16, color: '#FFFFFF' },
  menuSubtitle: { fontSize: 12, marginTop: 2, color: '#8E8E93' },
  chevron: { fontSize: 24, fontWeight: '300', color: '#8E8E93' },
  version: { fontSize: 14, color: '#8E8E93' },
  logoutButton: { marginTop: 16, marginBottom: 32 },
});
