import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Animated,
} from 'react-native';
import { useVenue } from '../../hooks/useVenue';
import { useCart } from '../../context/CartContext';
import SVGVenueMap from '../../components/SVGVenueMap';
import SelectionSummary from '../../components/SelectionSummary';

const POLL_INTERVAL_MS = 30_000; // 30 seconds

export default function SeatMapScreen({ route, navigation }) {
  const { venueId, event } = route.params;
  const { venue, loading, error, newlyUnavailable, refetch } = useVenue(
    venueId,
    POLL_INTERVAL_MS
  );
  const { selectedSeats } = useCart();

  // Subtle flash animation on the "refreshing" dot
  const dotOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Blink the indicator each time venue data refreshes
    Animated.sequence([
      Animated.timing(dotOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(800),
      Animated.timing(dotOpacity, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [venue]);

  const handleProceed = () => {
    navigation.navigate('Checkout', { event });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#C74331" />
        <Text style={styles.loadingText}>Loading venue map...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>⚠️ {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.venueName}>{venue?.name}</Text>
          {/* Live refresh indicator */}
          <Animated.View style={[styles.liveDot, { opacity: dotOpacity }]} />
        </View>
        <Text style={styles.hint}>Tap a seat to select · Refreshing every 30 s</Text>
        {newlyUnavailable.length > 0 && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️ {newlyUnavailable.length} seat{newlyUnavailable.length > 1 ? 's' : ''} just became unavailable
            </Text>
          </View>
        )}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {[
          { label: 'Available', color: '#4A90D9' },
          { label: 'Selected', color: '#2E7D32' },
          { label: 'Just taken', color: '#E65100' },
          { label: 'Booked', color: '#A08060' },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* Stage indicator */}
      <View style={styles.stage}>
        <Text style={styles.stageText}>STAGE</Text>
      </View>

      <ScrollView style={styles.mapContainer} showsVerticalScrollIndicator={false}>
        <SVGVenueMap venue={venue} newlyUnavailable={newlyUnavailable} />
        <View style={{ height: 160 }} />
      </ScrollView>

      <SelectionSummary onProceed={handleProceed} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EFD8BB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EFD8BB' },
  loadingText: { color: '#7A5C44', marginTop: 12 },
  errorText: { color: '#C74331', fontSize: 16 },
  header: { padding: 16, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  venueName: { color: '#2E2E2E', fontSize: 18, fontWeight: '700' },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2E7D32',
  },
  hint: { color: '#A08060', fontSize: 12, marginTop: 4 },
  warningBanner: {
    marginTop: 8,
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E65100',
  },
  warningText: { color: '#5D2E00', fontSize: 12, fontWeight: '600' },
  legend: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 3 },
  legendLabel: { color: '#7A5C44', fontSize: 11 },
  stage: {
    marginHorizontal: 40,
    backgroundColor: '#F7E3E0',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C7A882',
  },
  stageText: { color: '#7A5C44', fontSize: 13, fontWeight: '600', letterSpacing: 2 },
  mapContainer: { flex: 1 },
});
