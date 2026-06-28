import * as ImagePicker from 'expo-image-picker';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useState } from 'react';
import { COLORS } from '../../constants';
import { useAuthStore } from '../../stores/authStore';
import { useReviewStore } from '../../stores/reviewStore';
import StarRating from './StarRating';

interface Props {
  stallId: string;
  visible: boolean;
  onClose: () => void;
}

export default function AddReviewModal({ stallId, visible, onClose }: Props) {
  const { session } = useAuthStore();
  const { addReview } = useReviewStore();
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - imageUris.length,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUris((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, 5));
    }
  };

  const removeImage = (uri: string) =>
    setImageUris((prev) => prev.filter((u) => u !== uri));

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('내용을 입력해주세요.');
      return;
    }
    if (!session) return;
    setSubmitting(true);
    try {
      await addReview({ stallId, userId: session.user.id, rating, content: content.trim(), imageUris });
      setRating(5);
      setContent('');
      setImageUris([]);
      onClose();
    } catch (e: any) {
      Alert.alert('오류', e.message ?? '리뷰 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>리뷰 작성</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>별점</Text>
            <StarRating value={rating} onChange={setRating} size={32} />

            <Text style={styles.label}>리뷰 내용</Text>
            <TextInput
              style={styles.textInput}
              placeholder="노점상에 대한 솔직한 리뷰를 남겨주세요"
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.charCount}>{content.length}/500</Text>

            <Text style={styles.label}>사진 첨부 ({imageUris.length}/5)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageRow}>
              {imageUris.map((uri) => (
                <View key={uri} style={styles.imageWrapper}>
                  <Image source={{ uri }} style={styles.previewImage} />
                  <Pressable style={styles.removeBtn} onPress={() => removeImage(uri)}>
                    <Text style={styles.removeBtnText}>✕</Text>
                  </Pressable>
                </View>
              ))}
              {imageUris.length < 5 && (
                <Pressable style={styles.addImageBtn} onPress={pickImages}>
                  <Text style={styles.addImageIcon}>📷</Text>
                  <Text style={styles.addImageText}>사진 추가</Text>
                </Pressable>
              )}
            </ScrollView>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>리뷰 등록</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  closeBtn: { padding: 4 },
  closeText: { fontSize: 18, color: COLORS.textSecondary },
  body: { flex: 1, padding: 16 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 16, marginBottom: 8 },
  textInput: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 10, padding: 14, fontSize: 15, color: COLORS.text,
    textAlignVertical: 'top', minHeight: 100,
  },
  charCount: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'right', marginTop: 4 },
  imageRow: { flexDirection: 'row' },
  imageWrapper: { marginRight: 10, position: 'relative' },
  previewImage: { width: 90, height: 90, borderRadius: 10 },
  removeBtn: {
    position: 'absolute', top: -6, right: -6,
    backgroundColor: COLORS.error, borderRadius: 12,
    width: 22, height: 22, alignItems: 'center', justifyContent: 'center',
  },
  removeBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  addImageBtn: {
    width: 90, height: 90, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
    backgroundColor: COLORS.surface,
  },
  addImageIcon: { fontSize: 24 },
  addImageText: { fontSize: 11, color: COLORS.textSecondary },
  footer: { padding: 16, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: 12, padding: 16, alignItems: 'center' },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
