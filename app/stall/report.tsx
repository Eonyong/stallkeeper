import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, STALL_CATEGORIES } from '../../src/constants';
import { useAuthStore } from '../../src/stores/authStore';
import { useLocationPickerStore } from '../../src/stores/locationPickerStore';
import { useStallStore } from '../../src/stores/stallStore';
import { StallCategory } from '../../src/types';

export default function ReportStallScreen() {
  const { session } = useAuthStore();
  const { submitReport } = useStallStore();
  const { result: pickedLocation, setResult: clearPickedLocation } = useLocationPickerStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<StallCategory>('food');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 피커에서 돌아왔을 때 결과 적용
  useFocusEffect(
    useCallback(() => {
      if (pickedLocation) {
        setLocation({ latitude: pickedLocation.latitude, longitude: pickedLocation.longitude });
        if (pickedLocation.address) setAddress(pickedLocation.address);
        clearPickedLocation(null);
      }
    }, [pickedLocation])
  );

  const getGPSLocation = async () => {
    setLocating(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      try {
        const [geo] = await Location.reverseGeocodeAsync(loc.coords);
        if (geo) {
          const parts = [geo.region, geo.city, geo.district, geo.street, geo.streetNumber].filter(Boolean);
          setAddress(parts.join(' '));
        }
      } catch {}
    } else {
      Alert.alert('위치 권한 필요', '설정에서 위치 권한을 허용해주세요.');
    }
    setLocating(false);
  };

  const openMapPicker = () => {
    const params = location
      ? `?lat=${location.latitude}&lng=${location.longitude}`
      : '';
    router.push(`/picker/location${params}` as any);
  };

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('권한 필요', '사진 접근 권한이 필요합니다.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 3 - imageUris.length,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUris((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, 3));
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('가게 이름을 입력해주세요.'); return; }
    if (!address.trim()) { Alert.alert('주소를 입력해주세요.'); return; }
    if (!location) { Alert.alert('위치를 선택해주세요.', 'GPS 또는 지도에서 위치를 선택해주세요.'); return; }
    if (!session) return;

    setSubmitting(true);
    try {
      await submitReport({
        reporterId: session.user.id,
        name: name.trim(),
        category,
        latitude: location.latitude,
        longitude: location.longitude,
        address: address.trim(),
        description: description.trim(),
        imageUris,
      });
      Alert.alert('제보 완료! 🎉', '소중한 제보 감사합니다. 검토 후 지도에 표시됩니다.', [
        { text: '확인', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('오류', e.message ?? '제보 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              📍 아직 등록되지 않은 노점상을 발견하셨나요?{'\n'}
              제보해주시면 지도에 표시해드려요!
            </Text>
          </View>

          <Text style={styles.label}>가게 이름 *</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 순대 할머니 노점"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>카테고리</Text>
          <View style={styles.categoryGrid}>
            {STALL_CATEGORIES.map((c) => (
              <Pressable
                key={c.key}
                style={[styles.categoryBtn, category === c.key && styles.categoryBtnActive]}
                onPress={() => setCategory(c.key as StallCategory)}
              >
                <Text style={styles.categoryEmoji}>{c.emoji}</Text>
                <Text style={[styles.categoryLabel, category === c.key && styles.categoryLabelActive]}>
                  {c.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* 위치 선택 */}
          <Text style={styles.label}>위치 *</Text>
          <View style={[styles.locationCard, location && styles.locationCardSelected]}>
            {location ? (
              <Text style={styles.locationAddress} numberOfLines={2}>
                {address || '주소 확인 중...'}
              </Text>
            ) : (
              <Text style={styles.locationPlaceholder}>
                아래 버튼으로 위치를 선택해주세요
              </Text>
            )}
            <View style={styles.locationBtns}>
              <Pressable style={styles.locationBtn} onPress={getGPSLocation} disabled={locating}>
                {locating
                  ? <ActivityIndicator size="small" color={COLORS.primary} />
                  : <Text style={styles.locationBtnText}>📡 GPS</Text>
                }
              </Pressable>
              <Pressable style={[styles.locationBtn, styles.locationBtnMap]} onPress={openMapPicker}>
                <Text style={[styles.locationBtnText, { color: '#fff' }]}>🗺️ 지도에서 선택</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.label}>주소 *</Text>
          <TextInput
            style={styles.input}
            placeholder="예: 서울시 종로구 탑골공원 앞"
            value={address}
            onChangeText={setAddress}
          />

          <Text style={styles.label}>추가 설명 (선택)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="영업 시간, 특징 등을 알려주세요"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>사진 첨부 ({imageUris.length}/3)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageRow}>
            {imageUris.map((uri) => (
              <View key={uri} style={styles.imageWrapper}>
                <Image source={{ uri }} style={styles.previewImage} />
                <Pressable
                  style={styles.removeBtn}
                  onPress={() => setImageUris((prev) => prev.filter((u) => u !== uri))}
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </Pressable>
              </View>
            ))}
            {imageUris.length < 3 && (
              <Pressable style={styles.addImageBtn} onPress={pickImages}>
                <Text style={styles.addImageIcon}>📷</Text>
                <Text style={styles.addImageText}>사진 추가</Text>
              </Pressable>
            )}
          </ScrollView>

          <Pressable
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.submitText}>제보하기</Text>
            }
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, gap: 4, paddingBottom: 40 },
  infoBox: {
    backgroundColor: '#EFF6FF', borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: '#BFDBFE', marginBottom: 8,
  },
  infoText: { fontSize: 14, color: '#1D4ED8', lineHeight: 20 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 10, padding: 14, fontSize: 15, color: COLORS.text,
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryBtn: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', minWidth: 72,
  },
  categoryBtnActive: { borderColor: COLORS.primary, backgroundColor: '#FFF7ED' },
  categoryEmoji: { fontSize: 20 },
  categoryLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  categoryLabelActive: { color: COLORS.primary, fontWeight: '700' },

  locationCard: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, padding: 14, gap: 10,
  },
  locationCardSelected: { borderColor: COLORS.primary },
  locationAddress: { fontSize: 14, color: COLORS.text, fontWeight: '600', lineHeight: 20 },
  locationPlaceholder: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  locationBtns: { flexDirection: 'row', gap: 8 },
  locationBtn: {
    flex: 1, borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
  },
  locationBtnMap: { backgroundColor: COLORS.primary },
  locationBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  imageRow: { flexDirection: 'row', marginBottom: 8 },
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
    alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: COLORS.surface,
  },
  addImageIcon: { fontSize: 24 },
  addImageText: { fontSize: 11, color: COLORS.textSecondary },

  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 16,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
