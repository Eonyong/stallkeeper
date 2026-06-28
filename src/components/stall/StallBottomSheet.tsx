import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, STALL_CATEGORIES } from '../../constants';
import { useAuthStore } from '../../stores/authStore';
import { useFavoriteStore } from '../../stores/favoriteStore';
import { Stall } from '../../types';

interface Props {
  stall: Stall;
  onClose: () => void;
}

export default function StallBottomSheet({ stall, onClose }: Props) {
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
    <View style={styles.sheet}>
      <View style={styles.handle} />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.emoji}>{category?.emoji ?? '🏮'}</Text>
          <View style={styles.titleInfo}>
            <Text style={styles.name}>{stall.name}</Text>
            <View style={[styles.badge, stall.is_open ? styles.open : styles.closed]}>
              <Text style={styles.badgeText}>
                {stall.is_open ? '🟢 영업중' : '⚫ 영업종료'}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={handleFavorite} style={styles.iconBtn}>
            <Text style={styles.iconText}>{favorited ? '❤️' : '🤍'}</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.iconBtn}>
            <Text style={styles.iconText}>✕</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.menuList} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>메뉴</Text>
        {(stall.menu_items ?? []).length === 0 ? (
          <Text style={styles.noMenu}>등록된 메뉴가 없습니다</Text>
        ) : (
          stall.menu_items?.map((item) => (
            <View key={item.id} style={[styles.menuItem, item.is_sold_out && styles.soldOut]}>
              <View style={styles.menuInfo}>
                <Text style={[styles.menuName, item.is_sold_out && styles.soldOutText]}>
                  {item.name}
                </Text>
                {item.description && (
                  <Text style={styles.menuDesc}>{item.description}</Text>
                )}
              </View>
              <View style={styles.menuRight}>
                <Text style={styles.price}>
                  {item.price.toLocaleString()}원
                </Text>
                {item.is_sold_out && (
                  <Text style={styles.soldOutBadge}>품절</Text>
                )}
              </View>
            </View>
          ))
        )}

        <Pressable
          style={styles.detailButton}
          onPress={() => { onClose(); router.push(`/stall/${stall.id}`); }}
        >
          <Text style={styles.detailButtonText}>상세 페이지 보기</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '55%', paddingBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 8,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border,
    alignSelf: 'center', marginTop: 10, marginBottom: 12,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: 16, marginBottom: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  emoji: { fontSize: 32 },
  titleInfo: { flex: 1 },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  badge: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4 },
  open: { backgroundColor: '#DCFCE7' },
  closed: { backgroundColor: '#F1F5F9' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8 },
  iconText: { fontSize: 20 },
  menuList: { paddingHorizontal: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  noMenu: { color: COLORS.textSecondary, fontSize: 14 },
  menuItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  soldOut: { opacity: 0.5 },
  menuInfo: { flex: 1, marginRight: 12 },
  menuName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  menuDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  menuRight: { alignItems: 'flex-end' },
  price: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  soldOutText: { textDecorationLine: 'line-through' },
  soldOutBadge: { fontSize: 11, color: COLORS.error, fontWeight: '600', marginTop: 2 },
  detailButton: {
    marginTop: 16, backgroundColor: '#FFF7ED', borderRadius: 10,
    padding: 14, alignItems: 'center',
  },
  detailButtonText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
});
