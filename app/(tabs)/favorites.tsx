import { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants';
import { useAuthStore } from '../../src/stores/authStore';
import { useFavoriteStore } from '../../src/stores/favoriteStore';
import StallCard from '../../src/components/stall/StallCard';

export default function FavoritesScreen() {
  const { session } = useAuthStore();
  const { favorites, fetchFavorites } = useFavoriteStore();

  useEffect(() => {
    if (session) fetchFavorites(session.user.id);
  }, [session]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>❤️ 즐겨찾기</Text>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🏮</Text>
          <Text style={styles.emptyText}>즐겨찾기한 노점상이 없어요</Text>
          <Text style={styles.emptySubText}>지도에서 마음에 드는 노점상을 찾아보세요!</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) =>
            item.stall ? <StallCard stall={item.stall} /> : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.surface },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  list: { padding: 16, gap: 12 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 56 },
  emptyText: { fontSize: 17, fontWeight: '600', color: COLORS.text },
  emptySubText: { fontSize: 14, color: COLORS.textSecondary },
});
