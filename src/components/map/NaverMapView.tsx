/**
 * 모바일용 Naver Maps — WebView + Naver Maps JavaScript API
 * 네이티브 SDK 없이 JS API로 동일하게 동작
 */
import { useRef, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stall, StallReport } from '../../types';
import { buildMapHTML } from './mapHTML';

interface Props {
  stalls: Stall[];
  reports: StallReport[];
  onMarkerPress: (stall: Stall) => void;
  onReportPress: (report: StallReport) => void;
  initialLatitude?: number;
  initialLongitude?: number;
}

const CLIENT_ID = process.env.EXPO_PUBLIC_NAVER_MAP_WEB_CLIENT_ID ?? '';

export default function StallMapView({
  stalls,
  reports,
  onMarkerPress,
  onReportPress,
  initialLatitude = 37.5665,
  initialLongitude = 126.978,
}: Props) {
  const webViewRef = useRef<WebView>(null);

  // 마커 데이터가 바뀌면 WebView에 메시지 전송
  const html = buildMapHTML(CLIENT_ID, initialLatitude, initialLongitude);

  const handleMessage = useCallback(
    (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'stallPress') {
          const stall = stalls.find((s) => s.id === data.id);
          if (stall) onMarkerPress(stall);
        } else if (data.type === 'reportPress') {
          const report = reports.find((r) => r.id === data.id);
          if (report) onReportPress(report);
        }
      } catch {}
    },
    [stalls, reports, onMarkerPress, onReportPress]
  );

  // 마커 업데이트를 WebView에 주입
  const updateMarkers = useCallback(() => {
    const script = `
      if (window.updateMarkers) {
        window.updateMarkers(
          ${JSON.stringify(stalls)},
          ${JSON.stringify(reports)}
        );
      }
    `;
    webViewRef.current?.injectJavaScript(script);
  }, [stalls, reports]);

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html }}
        style={StyleSheet.absoluteFill}
        onMessage={handleMessage}
        onLoad={updateMarkers}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        allowsInlineMediaPlayback
        originWhitelist={['*']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
