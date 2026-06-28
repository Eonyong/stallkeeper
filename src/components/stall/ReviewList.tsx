import {
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS } from '../../constants';
import { useAuthStore } from '../../stores/authStore';
import { useReviewStore } from '../../stores/reviewStore';
import { Review } from '../../types';
import StarRating from './StarRating';

function ReviewItem({ review }: { review: Review }) {
  const { session } = useAuthStore();
  const { deleteReview } = useReviewStore();
  const isOwn = session?.user.id === review.user_id;

  const handleDelete = () => {
    Alert.alert('리뷰 삭제', '이 리뷰를 삭제하시겠어요?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => deleteReview(review.id) },
    ]);
  };

  const createdAt = new Date(review.created_at).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{review.user?.nickname?.charAt(0) ?? '?'}</Text>
          </View>
          <View>
            <Text style={styles.nickname}>{review.user?.nickname ?? '익명'}</Text>
            <Text style={styles.date}>{createdAt}</Text>
          </View>
        </View>
        <View style={styles.cardRight}>
          <StarRating value={review.rating} size={14} />
          {isOwn && (
            <Pressable onPress={handleDelete} hitSlop={8}>
              <Text style={styles.deleteText}>삭제</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Text style={styles.content}>{review.content}</Text>

      {review.image_urls.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.images}>
          {review.image_urls.map((url, idx) => (
            <Image key={idx} source={{ uri: url }} style={styles.image} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

interface Props {
  stallId: string;
  onAddReview: () => void;
}

export default function ReviewList({ stallId, onAddReview }: Props) {
  const { reviews, isLoading } = useReviewStore();
  const { session } = useAuthStore();

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const userReviewed = reviews.some((r) => r.user_id === session?.user.id);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.sectionTitle}>리뷰 {reviews.length}개</Text>
          {reviews.length > 0 && (
            <View style={styles.avgRow}>
              <StarRating value={Math.round(avgRating)} size={14} />
              <Text style={styles.avgText}>{avgRating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        {session && !userReviewed && (
          <Pressable style={styles.addBtn} onPress={onAddReview}>
            <Text style={styles.addBtnText}>✏️ 리뷰 쓰기</Text>
          </Pressable>
        )}
      </View>

      {reviews.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>아직 리뷰가 없어요</Text>
          {session && !userReviewed && (
            <Text style={styles.emptySubText}>첫 리뷰를 남겨보세요!</Text>
          )}
        </View>
      ) : (
        reviews.map((review) => <ReviewItem key={review.id} review={review} />)
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 32 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 12, marginTop: 8,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  avgRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  avgText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  addBtn: {
    backgroundColor: '#FFF7ED', borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
  },
  addBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  empty: { paddingVertical: 24, alignItems: 'center' },
  emptyText: { fontSize: 15, color: COLORS.textSecondary },
  emptySubText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  nickname: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  date: { fontSize: 11, color: COLORS.textSecondary },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  deleteText: { fontSize: 12, color: COLORS.error },
  content: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  images: { marginTop: 10 },
  image: { width: 80, height: 80, borderRadius: 8, marginRight: 8 },
});
