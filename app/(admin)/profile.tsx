// Profile Screen (admin)
import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { logout } from '../store/slices/authSlice';

export default function AdminProfileScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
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
    { title: 'Manage Users', icon: '👥', onPress: () => Alert.alert('Coming Soon', 'User management will be available soon') },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000000' : '#F2F2F7' }]} contentContainerStyle={styles.content}>
      <Card style={styles.userCard}>
        <View style={[styles.avatar, { backgroundColor: '#FF9500' }]}>
          <Text style={styles.avatarText}>{user?.displayName?.charAt(0).toUpperCase() || 'A'}</Text>
        </View>
        <Text style={[styles.userName, { color: isDark ? '#FFFFFF' : '#000000' }]}>{user?.displayName}</Text>
        <Text style={[styles.userEmail, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>{user?.email}</Text>
        <View style={styles.roleBadge}><Text style={styles.roleText}>👑 {user?.role}</Text></View>
      </Card>
      <Card>
        <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>Settings</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingIcon}>🔔</Text>
            <Text style={[styles.settingText, { color: isDark ? '#FFFFFF' : '#000000' }]}>Push Notifications</Text>
          </View>
          <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: '#E5E5EA', true: '#34C759' }} thumbColor="#FFFFFF" />
        </View>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={[styles.menuItem, { borderTopWidth: index > 0 ? 1 : 0, borderTopColor: isDark ? '#38383A' : '#E5E5EA' }]} onPress={item.onPress}>
            <View style={styles.menuLeft}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={[styles.menuText, { color: isDark ? '#FFFFFF' : '#000000' }]}>{item.title}</Text>
            </View>
            <Text style={[styles.chevron, { color: isDark ? '#8E8E93' : '#C7C7CC' }]}>›</Text>
          </TouchableOpacity>
        ))}
      </Card>
      <Card>
        <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>About</Text>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>ℹ️</Text>
            <Text style={[styles.menuText, { color: isDark ? '#FFFFFF' : '#000000' }]}>App Version</Text>
          </View>
          <Text style={[styles.version, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>1.0.0</Text>
        </TouchableOpacity>
      </Card>
      <Button title="Logout" onPress={handleLogout} variant="danger" style={styles.logoutButton} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  userCard: { alignItems: 'center', paddingVertical: 24, marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },
  userName: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  userEmail: { fontSize: 14, marginBottom: 8 },
  roleBadge: { backgroundColor: '#FF950020', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  roleText: { color: '#FF9500', fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  settingInfo: { flexDirection: 'row', alignItems: 'center' },
  settingIcon: { fontSize: 20, marginRight: 12 },
  settingText: { fontSize: 16 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  menuIcon: { fontSize: 20, marginRight: 12 },
  menuText: { fontSize: 16 },
  chevron: { fontSize: 24, fontWeight: '300' },
  version: { fontSize: 14 },
  logoutButton: { marginTop: 16, marginBottom: 32 },
});
