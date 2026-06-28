import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AddReviewModal from '../../src/components/stall/AddReviewModal';
import ReviewList from '../../src/components/stall/ReviewList';
import { COLORS, STALL_CATEGORIES } from '../../src/constants';
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/stores/authStore';
import { useFavoriteStore } from '../../src/stores/favoriteStore';
import { useReviewStore } from '../../src/stores/reviewStore';
import { Stall } from '../../src/types';

export default function StallDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuthStore();
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore();
  const { fetchReviews } = useReviewStore();
  const [stall, setStall] = useState<Stall | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);

  useEffect(() => {
    fetchStall();
    fetchReviews(id);
  }, [id]);

  const fetchStall = async () => {
    const { data } = await supabase
      .from('stalls')
      .select('*, menu_items(*), vendor:profiles(*)')
      .eq('id', id)
      .single();
    setStall(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!stall) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>노점상 정보를 찾을 수 없어요.</Text>
      </SafeAreaView>
    );
  }

  const category = STALL_CATEGORIES.find((c) => c.key === stall.category);
  const favorited = isFavorite(stall.id);

  const handleFavorite = async () => {
    if (!session) return;
    if (favorited) await removeFavorite(session.user.id, stall.id);
    else await addFavorite(session.user.id, stall.id);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView stickyHeaderIndices={[0]}>
        {/* 상단 고정 헤더 */}
        <View style={styles.heroSection}>
          <Text style={styles.heroEmoji}>{category?.emoji ?? '🏮'}</Text>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>{stall.name}</Text>
            <View style={[styles.badge, stall.is_open ? styles.open : styles.closed]}>
              <Text style={styles.badgeText}>
                {stall.is_open ? '🟢 영업중' : '⚫ 영업종료'}
              </Text>
            </View>
          </View>
          <Pressable onPress={handleFavorite} style={styles.favoriteBtn}>
            <Text style={styles.favoriteBtnText}>{favorited ? '❤️' : '🤍'}</Text>
          </Pressable>
        </View>

        {/* 소개 */}
        {stall.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>소개</Text>
            <Text style={styles.description}>{stall.description}</Text>
          </View>
        )}

        {/* 위치 */}
        {stall.address && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>위치</Text>
            <Text style={styles.address}>📍 {stall.address}</Text>
          </View>
        )}

        {/* 메뉴 */}
        <View style={styles.section}>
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
                  <Text style={styles.price}>{item.price.toLocaleString()}원</Text>
                  {item.is_sold_out && <Text style={styles.soldOutBadge}>품절</Text>}
                </View>
              </View>
            ))
          )}
        </View>

        {/* 구분선 */}
        <View style={styles.divider} />

        {/* 리뷰 */}
        <ReviewList stallId={stall.id} onAddReview={() => setReviewModalVisible(true)} />
      </ScrollView>

      <AddReviewModal
        stallId={stall.id}
        visible={reviewModalVisible}
        onClose={() => setReviewModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, color: COLORS.textSecondary },
  heroSection: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  heroEmoji: { fontSize: 44 },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  badge: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4 },
  open: { backgroundColor: '#DCFCE7' },
  closed: { backgroundColor: '#F1F5F9' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  favoriteBtn: { padding: 8 },
  favoriteBtnText: { fontSize: 28 },
  section: {
    margin: 16, backgroundColor: COLORS.surface, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  description: { fontSize: 14, color: COLORS.text, lineHeight: 22 },
  address: { fontSize: 14, color: COLORS.text },
  noMenu: { color: COLORS.textSecondary, fontSize: 14 },
  menuItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  soldOut: { opacity: 0.5 },
  menuInfo: { flex: 1, marginRight: 12 },
  menuName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  menuDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  menuRight: { alignItems: 'flex-end' },
  price: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  soldOutText: { textDecorationLine: 'line-through' },
  soldOutBadge: { fontSize: 11, color: COLORS.error, fontWeight: '600', marginTop: 2 },
  divider: { height: 8, backgroundColor: COLORS.border, marginVertical: 8 },
});
