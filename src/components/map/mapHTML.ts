import { STALL_CATEGORIES } from '../../constants';

export function buildMapHTML(
  clientId: string,
  lat: number,
  lng: number
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html, body, #map { width:100%; height:100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://openapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}&submodules=geocoder"></script>
  <script>
    var map, stallMarkers = [], reportMarkers = [];

    function initMap() {
      map = new naver.maps.Map('map', {
        center: new naver.maps.LatLng(${lat}, ${lng}),
        zoom: 14,
        mapTypeControl: false,
        scaleControl: false,
        logoControl: true,
        mapDataControl: false,
      });
    }

    function makeStallIcon(isOpen, emoji) {
      return {
        content: [
          '<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">',
            '<div style="',
              'width:44px;height:44px;',
              'background:' + (isOpen ? '#F97316' : '#94A3B8') + ';',
              'border:3px solid ' + (isOpen ? '#EA580C' : '#64748B') + ';',
              'border-radius:10px;',
              'display:flex;align-items:center;justify-content:center;',
              'font-size:22px;',
              'box-shadow:0 2px 8px rgba(0,0,0,0.25);',
            '">' + emoji + '</div>',
            '<div style="',
              'margin-top:2px;background:white;border-radius:4px;',
              'padding:2px 6px;font-size:11px;font-weight:700;',
              'color:' + (isOpen ? '#16A34A' : '#94A3B8') + ';',
              'white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.15);',
            '">' + (isOpen ? '영업중' : '종료') + '</div>',
          '</div>'
        ].join(''),
        anchor: new naver.maps.Point(22, 48),
      };
    }

    function makeReportIcon(name) {
      return {
        content: [
          '<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">',
            '<div style="',
              'width:38px;height:38px;',
              'background:#3B82F6;',
              'border:2px dashed #1D4ED8;',
              'border-radius:8px;',
              'display:flex;align-items:center;justify-content:center;',
              'font-size:18px;',
              'box-shadow:0 2px 6px rgba(0,0,0,0.2);',
            '">📌</div>',
            '<div style="',
              'margin-top:2px;background:white;border-radius:4px;',
              'padding:2px 6px;font-size:10px;font-weight:700;',
              'color:#1D4ED8;white-space:nowrap;',
              'box-shadow:0 1px 3px rgba(0,0,0,0.15);',
            '">제보</div>',
          '</div>'
        ].join(''),
        anchor: new naver.maps.Point(19, 42),
      };
    }

    var CATEGORY_EMOJI = {
      food: '🍢', dessert: '🍡', drink: '🧋',
      clothing: '👕', accessories: '💍', etc: '🏮'
    };

    window.updateMarkers = function(stalls, reports) {
      // 기존 마커 제거
      stallMarkers.forEach(function(m) { m.setMap(null); });
      reportMarkers.forEach(function(m) { m.setMap(null); });
      stallMarkers = [];
      reportMarkers = [];

      // 노점상 마커
      stalls.forEach(function(stall) {
        var emoji = CATEGORY_EMOJI[stall.category] || '🏮';
        var marker = new naver.maps.Marker({
          position: new naver.maps.LatLng(stall.latitude, stall.longitude),
          map: map,
          icon: makeStallIcon(stall.is_open, emoji),
        });
        naver.maps.Event.addListener(marker, 'click', function() {
          window.ReactNativeWebView
            ? window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'stallPress', id: stall.id }))
            : window.parent.postMessage(JSON.stringify({ type: 'stallPress', id: stall.id }), '*');
        });
        stallMarkers.push(marker);
      });

      // 제보 마커
      reports.forEach(function(report) {
        var marker = new naver.maps.Marker({
          position: new naver.maps.LatLng(report.latitude, report.longitude),
          map: map,
          icon: makeReportIcon(report.name),
        });
        naver.maps.Event.addListener(marker, 'click', function() {
          window.ReactNativeWebView
            ? window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'reportPress', id: report.id }))
            : window.parent.postMessage(JSON.stringify({ type: 'reportPress', id: report.id }), '*');
        });
        reportMarkers.push(marker);
      });
    };

    if (typeof naver !== 'undefined' && naver.maps) {
      initMap();
    } else {
      document.querySelector('script[src*="openapi.map.naver"]')
        .addEventListener('load', initMap);
    }
  </script>
</body>
</html>`;
}
