import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, STALL_CATEGORIES } from '../../constants';
import { useAuthStore } from '../../stores/authStore';
import { useFavoriteStore } from '../../stores/favoriteStore';
import { Stall } from '../../types';

interface Props {
  stall: Stall;
}

export default function StallCard({ stall }: Props) {
  const { session } = useAuthStore();
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore();
  const category = STALL_CATEGORIES.find((c) => c.key === stall.category);
  const favorited = isFavorite(stall.id);

  const handleFavorite = async () => {
    if (!session) return;
    if (favorited) await removeFavorite(session.user.id, stall.id);
    else await addFavorite(session.user.id, stall.id);
  };

  return (
    <Pressable style={styles.card} onPress={() => router.push(`/stall/${stall.id}`)}>
      <View style={styles.row}>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.emoji}>{category?.emoji ?? '🏮'}</Text>
            <Text style={styles.name}>{stall.name}</Text>
            <View style={[styles.badge, stall.is_open ? styles.open : styles.closed]}>
              <Text style={styles.badgeText}>{stall.is_open ? '영업중' : '종료'}</Text>
            </View>
          </View>
          {stall.address && (
            <Text style={styles.address} numberOfLines={1}>{stall.address}</Text>
          )}
          <Text style={styles.menuCount}>
            메뉴 {stall.menu_items?.length ?? 0}개
          </Text>
        </View>
        <Pressable style={styles.heartButton} onPress={handleFavorite} hitSlop={8}>
          <Text style={styles.heart}>{favorited ? '❤️' : '🤍'}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  emoji: { fontSize: 18 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.text, flex: 1 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  open: { backgroundColor: '#DCFCE7' },
  closed: { backgroundColor: '#F1F5F9' },
  badgeText: { fontSize: 11, fontWeight: '600' },
  address: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 2 },
  menuCount: { fontSize: 12, color: COLORS.textSecondary },
  heartButton: { padding: 4 },
  heart: { fontSize: 22 },
});
