import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, STALL_CATEGORIES } from '../../constants';
import { StallReport } from '../../types';

interface Props {
  report: StallReport;
  onClose: () => void;
}

export default function ReportBottomSheet({ report, onClose }: Props) {
  const category = STALL_CATEGORIES.find((c) => c.key === report.category);
  const createdAt = new Date(report.created_at).toLocaleDateString('ko-KR', {
    month: 'short', day: 'numeric',
  });

  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.emoji}>{category?.emoji ?? '📌'}</Text>
          <View style={styles.titleInfo}>
            <Text style={styles.name}>{report.name}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>📌 제보 대기중</Text>
            </View>
          </View>
        </View>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {report.address && (
          <Text style={styles.address}>📍 {report.address}</Text>
        )}
        {report.description && (
          <Text style={styles.description}>{report.description}</Text>
        )}
        <Text style={styles.reporter}>
          제보자: {report.reporter?.nickname ?? '익명'} · {createdAt}
        </Text>

        {report.image_urls.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.images}>
            {report.image_urls.map((url, idx) => (
              <Image key={idx} source={{ uri: url }} style={styles.image} />
            ))}
          </ScrollView>
        )}

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            💡 이 노점상은 아직 검토 중입니다.{'\n'}
            실제 상인이라면 앱에서 직접 등록하여 운영해보세요!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '50%', paddingBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 8,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border,
    alignSelf: 'center', marginTop: 10, marginBottom: 12,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: 16, marginBottom: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  emoji: { fontSize: 30 },
  titleInfo: { flex: 1 },
  name: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  badge: {
    alignSelf: 'flex-start', borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 3, marginTop: 4,
    backgroundColor: '#DBEAFE',
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#1D4ED8' },
  closeBtn: { padding: 8 },
  closeText: { fontSize: 18, color: COLORS.textSecondary },
  body: { paddingHorizontal: 16 },
  address: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 6 },
  description: { fontSize: 14, color: COLORS.text, lineHeight: 20, marginBottom: 6 },
  reporter: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  images: { marginBottom: 12 },
  image: { width: 90, height: 90, borderRadius: 10, marginRight: 8 },
  notice: {
    backgroundColor: '#FFF7ED', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#FED7AA',
  },
  noticeText: { fontSize: 13, color: '#92400E', lineHeight: 20 },
});
