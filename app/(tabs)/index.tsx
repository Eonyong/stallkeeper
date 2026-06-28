import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReportBottomSheet from '../../src/components/stall/ReportBottomSheet';
import StallBottomSheet from '../../src/components/stall/StallBottomSheet';
import StallMapView from '../../src/components/map/NaverMapView';
import { COLORS } from '../../src/constants';
import { useStallStore } from '../../src/stores/stallStore';

export default function MapScreen() {
  const { stalls, reports, isLoading, fetchOpenStalls, fetchReports, selectStall, selectReport, selectedStall, selectedReport } =
    useStallStore();
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    fetchOpenStalls();
    fetchReports();
    requestLocation();
  }, []);

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({});
    setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏮 StallKeeper</Text>
        <View style={styles.headerStats}>
          <Text style={styles.headerSub}>영업중 {stalls.length}곳</Text>
          {reports.length > 0 && (
            <View style={styles.reportBadge}>
              <Text style={styles.reportBadgeText}>제보 {reports.length}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.mapContainer}>
        {isLoading ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <StallMapView
            stalls={stalls}
            reports={reports}
            onMarkerPress={selectStall}
            onReportPress={selectReport}
            initialLatitude={userLocation?.latitude}
            initialLongitude={userLocation?.longitude}
          />
        )}

        {/* 제보하기 FAB */}
        <Pressable
          style={styles.fab}
          onPress={() => router.push('/stall/report')}
        >
          <Text style={styles.fabIcon}>📌</Text>
          <Text style={styles.fabText}>제보하기</Text>
        </Pressable>
      </View>

      {selectedStall && (
        <StallBottomSheet stall={selectedStall} onClose={() => selectStall(null)} />
      )}
      {selectedReport && (
        <ReportBottomSheet report={selectedReport} onClose={() => selectReport(null)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  headerStats: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerSub: { fontSize: 13, color: COLORS.textSecondary },
  reportBadge: {
    backgroundColor: '#DBEAFE', borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  reportBadgeText: { fontSize: 11, fontWeight: '700', color: '#1D4ED8' },
  mapContainer: { flex: 1, position: 'relative' },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#E8F4E8',
  },
  fab: {
    position: 'absolute', right: 16, bottom: 24,
    backgroundColor: '#3B82F6',
    borderRadius: 28, paddingHorizontal: 18, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 6, elevation: 6,
  },
  fabIcon: { fontSize: 18 },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
