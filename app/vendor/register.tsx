import * as Location from 'expo-location';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/stores/authStore';
import { useLocationPickerStore } from '../../src/stores/locationPickerStore';
import { StallCategory } from '../../src/types';

export default function VendorRegisterScreen() {
  const { session } = useAuthStore();
  const { result: pickedLocation, setResult: clearPickedLocation } = useLocationPickerStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState<StallCategory>('food');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleRegister = async () => {
    if (!name) { setError('가게 이름을 입력해주세요.'); return; }
    if (!address) { setError('주소를 입력해주세요.'); return; }
    if (!location) { setError('위치를 선택해주세요. GPS 또는 지도에서 선택해주세요.'); return; }

    setLoading(true);
    setError('');

    const { error: err } = await supabase.from('stalls').insert({
      vendor_id: session!.user.id,
      name,
      description: description || null,
      address,
      category,
      latitude: location.latitude,
      longitude: location.longitude,
      is_open: false,
    });

    if (err) setError(err.message);
    else router.back();
    setLoading(false);
  };


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>가게 등록</Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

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
          <Text style={styles.label}>영업 위치 *</Text>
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
                  : <Text style={styles.locationBtnText}>📡 현재 위치</Text>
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

          <Text style={styles.label}>소개 (선택)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="가게 소개를 적어주세요"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Pressable style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>등록하기</Text>
            }
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, gap: 8, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, marginTop: 8 },
  input: {
    backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 10, padding: 14, fontSize: 16, color: COLORS.text,
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 4 },
  categoryBtn: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', minWidth: 80,
  },
  categoryBtnActive: { borderColor: COLORS.primary, backgroundColor: '#FFF7ED' },
  categoryEmoji: { fontSize: 22 },
  categoryLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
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

  button: {
    backgroundColor: COLORS.primary, borderRadius: 10, padding: 16,
    alignItems: 'center', marginTop: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  error: { color: COLORS.error, fontSize: 13, textAlign: 'center' },
});
