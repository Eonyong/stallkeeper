import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stall, StallReport } from '../../types';

declare global {
  interface Window {
    naver: any;
    __naverMapCallback?: () => void;
  }
}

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
  const mapRef = useRef<HTMLDivElement>(null);
  const naverMapRef = useRef<any>(null);
  const stallMarkersRef = useRef<any[]>([]);
  const reportMarkersRef = useRef<any[]>([]);

  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current || !window.naver) return;
      naverMapRef.current = new window.naver.maps.Map(mapRef.current, {
        center: new window.naver.maps.LatLng(initialLatitude, initialLongitude),
        zoom: 14,
        mapTypeControl: false,
      });
    };

    if (window.naver?.maps) {
      initMap();
    } else {
      window.__naverMapCallback = initMap;
      if (!document.getElementById('naver-map-sdk')) {
        const script = document.createElement('script');
        script.id = 'naver-map-sdk';
        script.src = `https://openapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${CLIENT_ID}&callback=__naverMapCallback`;
        script.async = true;
        document.head.appendChild(script);
      }
    }
  }, []);

  // 노점상 마커
  useEffect(() => {
    if (!naverMapRef.current || !window.naver) return;
    stallMarkersRef.current.forEach((m) => m.setMap(null));
    stallMarkersRef.current = [];

    stalls.forEach((stall) => {
      const isOpen = stall.is_open;
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(stall.latitude, stall.longitude),
        map: naverMapRef.current,
        icon: {
          content: `
            <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
              <div style="
                width:40px;height:40px;
                background:${isOpen ? '#F97316' : '#94A3B8'};
                border:3px solid ${isOpen ? '#EA580C' : '#64748B'};
                border-radius:8px;
                display:flex;align-items:center;justify-content:center;
                font-size:20px;
                box-shadow:0 2px 6px rgba(0,0,0,0.3);
              ">🏮</div>
              <div style="
                margin-top:2px;background:white;border-radius:4px;
                padding:2px 6px;font-size:11px;font-weight:700;
                color:${isOpen ? '#16A34A' : '#94A3B8'};
                white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);
              ">${stall.name}</div>
            </div>`,
          anchor: new window.naver.maps.Point(20, 44),
        },
      });
      window.naver.maps.Event.addListener(marker, 'click', () => onMarkerPress(stall));
      stallMarkersRef.current.push(marker);
    });
  }, [stalls]);

  // 제보 마커
  useEffect(() => {
    if (!naverMapRef.current || !window.naver) return;
    reportMarkersRef.current.forEach((m) => m.setMap(null));
    reportMarkersRef.current = [];

    reports.forEach((report) => {
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(report.latitude, report.longitude),
        map: naverMapRef.current,
        icon: {
          content: `
            <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
              <div style="
                width:36px;height:36px;
                background:#3B82F6;
                border:2px dashed #1D4ED8;
                border-radius:8px;
                display:flex;align-items:center;justify-content:center;
                font-size:18px;
                box-shadow:0 2px 6px rgba(0,0,0,0.2);
                opacity:0.9;
              ">📌</div>
              <div style="
                margin-top:2px;background:white;border-radius:4px;
                padding:2px 6px;font-size:10px;font-weight:700;
                color:#1D4ED8;
                white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);
              ">제보 · ${report.name}</div>
            </div>`,
          anchor: new window.naver.maps.Point(18, 40),
        },
      });
      window.naver.maps.Event.addListener(marker, 'click', () => onReportPress(report));
      reportMarkersRef.current.push(marker);
    });
  }, [reports]);

  return (
    <View style={styles.container}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
