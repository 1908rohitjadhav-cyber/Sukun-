import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { usePlaybackStore } from '../../store/playbackStore';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { downloads } = useLibraryStore();
  const { stop } = usePlaybackStore();

  const handleLogout = async () => {
    // Stop playback first
    await stop();
    // Clear auth session
    await logout();
  };

  return (
    <LinearGradient
      colors={['#0F051D', '#120723', '#0B0415']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Settings</Text>

          {/* User Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarBig}>
              <Text style={styles.avatarBigText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
            <Text style={styles.usernameText}>{user?.name || 'Listener'}</Text>
            <Text style={styles.emailText}>{user?.email || 'listener@purpleharmony.com'}</Text>
          </View>

          {/* Settings Section: Music Settings */}
          <Text style={styles.sectionHeader}>Audio Quality</Text>
          <View style={styles.settingsGroup}>
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="wifi" size={22} color="#A78BFA" />
                <Text style={styles.settingLabel}>Streaming Quality</Text>
              </View>
              <Text style={styles.settingValue}>High (320kbps)</Text>
            </View>
            <View style={styles.settingDivider} />
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="cellular" size={22} color="#A78BFA" />
                <Text style={styles.settingLabel}>Low Bandwidth Saver</Text>
              </View>
              <Text style={styles.settingValue}>Adaptive (96kbps)</Text>
            </View>
          </View>

          {/* Settings Section: Storage Settings */}
          <Text style={styles.sectionHeader}>Offline & Storage</Text>
          <View style={styles.settingsGroup}>
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="cloud-download-outline" size={22} color="#8B5CF6" />
                <Text style={styles.settingLabel}>Offline Songs</Text>
              </View>
              <Text style={styles.settingValue}>
                {downloads.length} {downloads.length === 1 ? 'track' : 'tracks'}
              </Text>
            </View>
            <View style={styles.settingDivider} />
            <View style={styles.settingRow}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="refresh" size={22} color="#8B5CF6" />
                <Text style={styles.settingLabel}>Auto-Cache Lyrics</Text>
              </View>
              <Text style={styles.settingValue}>Enabled</Text>
            </View>
          </View>

          {/* Settings Section: Account */}
          <Text style={styles.sectionHeader}>Account</Text>
          <View style={styles.settingsGroup}>
            <TouchableOpacity style={styles.settingRowInteractive}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="person-outline" size={22} color="#60A5FA" />
                <Text style={styles.settingLabel}>Edit Profile</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
            </TouchableOpacity>
            <View style={styles.settingDivider} />
            <TouchableOpacity style={styles.settingRowInteractive}>
              <View style={styles.settingLabelContainer}>
                <Ionicons name="shield-checkmark-outline" size={22} color="#60A5FA" />
                <Text style={styles.settingLabel}>Privacy Settings</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>

          {/* Bottom space */}
          <View style={{ height: 180 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 44 : 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 28,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 24,
    paddingVertical: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginBottom: 32,
  },
  avatarBig: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  avatarBigText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
  },
  usernameText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
  },
  emailText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 6,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A78BFA',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  settingsGroup: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    overflow: 'hidden',
    marginBottom: 28,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingRowInteractive: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
  },
  settingLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  settingValue: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontWeight: '600',
  },
  settingDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    height: 52,
    borderRadius: 16,
    marginTop: 10,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
});
