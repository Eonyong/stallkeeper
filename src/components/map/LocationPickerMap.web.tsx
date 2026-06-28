import { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants';

declare global {
  interface Window {
    naver: any;
    __naverPickerCallback?: () => void;
  }
}

export interface PickedLocation {
  latitude: number;
  longitude: number;
  address: string;
}

interface Props {
  initialLatitude?: number;
  initialLongitude?: number;
  onLocationChange: (loc: PickedLocation) => void;
}

const CLIENT_ID = process.env.EXPO_PUBLIC_NAVER_MAP_WEB_CLIENT_ID ?? '';

export default function LocationPickerMap({
  initialLatitude = 37.5665,
  initialLongitude = 126.978,
  onLocationChange,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const naverMapRef = useRef<any>(null);
  const onLocationChangeRef = useRef(onLocationChange);
  onLocationChangeRef.current = onLocationChange;

  const reverseGeocode = (lat: number, lng: number) => {
    if (!window.naver?.maps?.Service) {
      onLocationChangeRef.current({ latitude: lat, longitude: lng, address: '' });
      return;
    }
    window.naver.maps.Service.reverseGeocode(
      { coords: new window.naver.maps.LatLng(lat, lng), orders: 'roadaddr,addr' },
      (status: any, response: any) => {
        if (status === window.naver.maps.Service.Status.OK) {
          const addr =
            response.v2?.address?.roadAddress ||
            response.v2?.address?.jibunAddress ||
            '';
          onLocationChangeRef.current({ latitude: lat, longitude: lng, address: addr });
        } else {
          onLocationChangeRef.current({ latitude: lat, longitude: lng, address: '' });
        }
      }
    );
  };

  const initMap = () => {
    if (!mapRef.current || !window.naver) return;

    const map = new window.naver.maps.Map(mapRef.current, {
      center: new window.naver.maps.LatLng(initialLatitude, initialLongitude),
      zoom: 15,
      mapTypeControl: false,
      scaleControl: false,
    });
    naverMapRef.current = map;

    // 초기 위치 역지오코딩
    reverseGeocode(initialLatitude, initialLongitude);

    // 지도가 멈추면 중심 좌표 역지오코딩
    window.naver.maps.Event.addListener(map, 'idle', () => {
      const center = map.getCenter();
      reverseGeocode(center.lat(), center.lng());
    });
  };

  useEffect(() => {
    const sdkId = 'naver-map-picker-sdk';

    if (window.naver?.maps) {
      initMap();
      return;
    }

    window.__naverPickerCallback = initMap;
    if (!document.getElementById(sdkId)) {
      const script = document.createElement('script');
      script.id = sdkId;
      script.src = `https://openapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${CLIENT_ID}&submodules=geocoder&callback=__naverPickerCallback`;
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  return (
    <View style={styles.container}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

      {/* 중앙 고정 핀 */}
      <View style={styles.pinContainer} pointerEvents="none">
        <Text style={styles.pinEmoji}>📍</Text>
        <View style={styles.pinShadow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pinContainer: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  pinEmoji: {
    fontSize: 44,
    marginBottom: -4,
    // 핀 bottom이 지도 중심점에 오도록 올림
    transform: [{ translateY: -22 }],
  },
  pinShadow: {
    width: 12, height: 6, borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
    transform: [{ translateY: -26 }],
  },
});
