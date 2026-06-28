import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants';
import { useAuthStore } from '../../src/stores/authStore';

export default function ProfileScreen() {
  const { profile, signOut } = useAuthStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>👤 프로필</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.nickname?.charAt(0) ?? '?'}
          </Text>
        </View>
        <Text style={styles.nickname}>{profile?.nickname ?? '닉네임 없음'}</Text>
        <Text style={styles.email}>{profile?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {profile?.role === 'vendor' ? '🏮 상인' : '🛒 고객'}
          </Text>
        </View>
      </View>

      <Pressable style={styles.signOutButton} onPress={signOut}>
        <Text style={styles.signOutText}>로그아웃</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 16, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  card: {
    margin: 16, backgroundColor: COLORS.surface, borderRadius: 16,
    padding: 24, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: 4,
  },
  avatarText: { fontSize: 30, fontWeight: '800', color: '#fff' },
  nickname: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textSecondary },
  roleBadge: {
    backgroundColor: '#FFF7ED', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 6, marginTop: 4,
  },
  roleText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  signOutButton: {
    margin: 16, borderWidth: 1.5, borderColor: COLORS.error,
    borderRadius: 10, padding: 14, alignItems: 'center',
  },
  signOutText: { color: COLORS.error, fontWeight: '700', fontSize: 15 },
});
