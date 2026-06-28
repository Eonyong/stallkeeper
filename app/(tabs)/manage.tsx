import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants';
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/stores/authStore';
import { useStallStore } from '../../src/stores/stallStore';
import { Stall } from '../../src/types';

export default function ManageScreen() {
  const { session } = useAuthStore();
  const { toggleOpen } = useStallStore();
  const [myStalls, setMyStalls] = useState<Stall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetchMyStalls();
  }, [session]);

  const fetchMyStalls = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('stalls')
      .select('*, menu_items(*)')
      .eq('vendor_id', session!.user.id);
    setMyStalls(data ?? []);
    setLoading(false);
  };

  const handleToggle = async (stall: Stall) => {
    await toggleOpen(stall.id, !stall.is_open);
    setMyStalls((prev) =>
      prev.map((s) => (s.id === stall.id ? { ...s, is_open: !s.is_open } : s))
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>🏮 내 가게 관리</Text>
        <Pressable style={styles.addButton} onPress={() => router.push('/vendor/register')}>
          <Text style={styles.addButtonText}>+ 등록</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={COLORS.primary} />
      ) : myStalls.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🏮</Text>
          <Text style={styles.emptyText}>등록된 가게가 없어요</Text>
          <Pressable style={styles.emptyButton} onPress={() => router.push('/vendor/register')}>
            <Text style={styles.emptyButtonText}>가게 등록하기</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={myStalls}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.stallCard}>
              <View style={styles.stallInfo}>
                <Text style={styles.stallName}>{item.name}</Text>
                <Text style={styles.stallMeta}>
                  메뉴 {item.menu_items?.length ?? 0}개
                </Text>
              </View>
              <View style={styles.toggleRow}>
                <Text style={[styles.status, item.is_open ? styles.open : styles.closed]}>
                  {item.is_open ? '영업중' : '영업종료'}
                </Text>
                <Switch
                  value={item.is_open}
                  onValueChange={() => handleToggle(item)}
                  trackColor={{ false: COLORS.border, true: COLORS.open }}
                  thumbColor={COLORS.surface}
                />
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.surface,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  addButton: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  loader: { marginTop: 40 },
  list: { padding: 16, gap: 12 },
  stallCard: {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: COLORS.border,
  },
  stallInfo: { flex: 1 },
  stallName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  stallMeta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  status: { fontSize: 13, fontWeight: '600' },
  open: { color: COLORS.open },
  closed: { color: COLORS.closed },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyIcon: { fontSize: 56 },
  emptyText: { fontSize: 17, fontWeight: '600', color: COLORS.text },
  emptyButton: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  emptyButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
