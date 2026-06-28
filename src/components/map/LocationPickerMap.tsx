/**
 * 모바일용 위치 피커 — WebView + Naver Maps JS API (Uber 스타일)
 */
import { useCallback, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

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
  const onLocationChangeRef = useRef(onLocationChange);
  onLocationChangeRef.current = onLocationChange;

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'locationChange') {
        onLocationChangeRef.current({
          latitude: data.latitude,
          longitude: data.longitude,
          address: data.address ?? '',
        });
      }
    } catch {}
  }, []);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    html,body,#map{width:100%;height:100%;}
    #pin{
      position:fixed;top:50%;left:50%;
      transform:translate(-50%,-100%);
      font-size:42px;pointer-events:none;z-index:100;
      filter:drop-shadow(0 4px 6px rgba(0,0,0,0.3));
    }
    #shadow{
      position:fixed;top:50%;left:50%;
      transform:translate(-50%,2px);
      width:14px;height:7px;border-radius:50%;
      background:rgba(0,0,0,0.25);pointer-events:none;z-index:100;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="pin">📍</div>
  <div id="shadow"></div>
  <script src="https://openapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${CLIENT_ID}&submodules=geocoder"></script>
  <script>
    var debounceTimer;

    function reverseGeocode(lat, lng) {
      if (!naver.maps.Service) {
        sendLocation(lat, lng, '');
        return;
      }
      naver.maps.Service.reverseGeocode(
        { coords: new naver.maps.LatLng(lat, lng), orders: 'roadaddr,addr' },
        function(status, response) {
          var addr = '';
          if (status === naver.maps.Service.Status.OK) {
            addr = (response.v2 && response.v2.address)
              ? (response.v2.address.roadAddress || response.v2.address.jibunAddress || '')
              : '';
          }
          sendLocation(lat, lng, addr);
        }
      );
    }

    function sendLocation(lat, lng, addr) {
      var msg = JSON.stringify({ type: 'locationChange', latitude: lat, longitude: lng, address: addr });
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(msg);
    }

    function initMap() {
      var map = new naver.maps.Map('map', {
        center: new naver.maps.LatLng(${initialLatitude}, ${initialLongitude}),
        zoom: 15,
        mapTypeControl: false,
        scaleControl: false,
      });

      reverseGeocode(${initialLatitude}, ${initialLongitude});

      naver.maps.Event.addListener(map, 'idle', function() {
        var c = map.getCenter();
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function() {
          reverseGeocode(c.lat(), c.lng());
        }, 400);
      });
    }

    if (typeof naver !== 'undefined' && naver.maps) {
      initMap();
    } else {
      document.querySelector('script[src*="openapi.map.naver"]')
        .addEventListener('load', initMap);
    }
  </script>
</body>
</html>`;

  return (
    <View style={styles.container}>
      <WebView
        source={{ html }}
        style={StyleSheet.absoluteFill}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        originWhitelist={['*']}
      />
      {/* 중앙 고정 핀은 WebView 내 HTML/CSS로 처리됨 */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
