import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LocationPickerMap, { PickedLocation } from '../../src/components/map/LocationPickerMap';
import { COLORS } from '../../src/constants';
import { useLocationPickerStore } from '../../src/stores/locationPickerStore';

export default function LocationPickerScreen() {
  const params = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const { setResult } = useLocationPickerStore();

  const initialLat = params.lat ? parseFloat(params.lat) : 37.5665;
  const initialLng = params.lng ? parseFloat(params.lng) : 126.978;

  const [current, setCurrent] = useState<PickedLocation>({
    latitude: initialLat,
    longitude: initialLng,
    address: '',
  });
  const [locating, setLocating] = useState(false);
  const [mapKey, setMapKey] = useState(0); // 지도 리셋용

  const goToMyLocation = async () => {
    setLocating(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({});
      setCurrent((prev) => ({
        ...prev,
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      }));
      setMapKey((k) => k + 1); // 지도 재마운트로 카메라 이동
    }
    setLocating(false);
  };

  const handleConfirm = () => {
    setResult(current);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* 주소 표시 바 */}
      <View style={styles.addressBar}>
        <Text style={styles.addressIcon}>📍</Text>
        <Text style={styles.addressText} numberOfLines={1}>
          {current.address || '지도를 움직여 위치를 선택하세요'}
        </Text>
      </View>

      {/* 지도 */}
      <View style={styles.mapContainer}>
        <LocationPickerMap
          key={mapKey}
          initialLatitude={current.latitude}
          initialLongitude={current.longitude}
          onLocationChange={setCurrent}
        />

        {/* 현재 위치 버튼 */}
        <Pressable style={styles.myLocationBtn} onPress={goToMyLocation} disabled={locating}>
          {locating
            ? <ActivityIndicator size="small" color={COLORS.primary} />
            : <Text style={styles.myLocationIcon}>◎</Text>
          }
        </Pressable>
      </View>

      {/* 하단 확인 영역 */}
      <View style={styles.footer}>
        <Pressable style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmText}>이 위치로 선택</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  addressBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  addressIcon: { fontSize: 18 },
  addressText: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },

  mapContainer: { flex: 1, position: 'relative' },

  myLocationBtn: {
    position: 'absolute', right: 14, bottom: 14,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18, shadowRadius: 5, elevation: 5,
    borderWidth: 1, borderColor: COLORS.border,
  },
  myLocationIcon: { fontSize: 22, color: COLORS.primary },

  footer: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16,
  },
  confirmBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
