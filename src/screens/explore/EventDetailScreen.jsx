import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEventById } from '../../store/eventsSlice';
import { useCart } from '../../context/CartContext';
import { formatEventDate } from '../../utils/dateFormatter';
import { formatPrice } from '../../utils/priceCalculator';

export default function EventDetailScreen({ route, navigation }) {
  const { eventId } = route.params;
  const dispatch = useDispatch();
  const { selectedEvent, loading } = useSelector((state) => state.events);
  const { setEvent } = useCart();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    dispatch(fetchEventById(eventId));
  }, [eventId]);

  useEffect(() => {
    if (selectedEvent) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [selectedEvent]);

  const handleChooseSeats = () => {
    setEvent(selectedEvent.id, selectedEvent.price_tiers);
    navigation.navigate('SeatMap', { venueId: selectedEvent.venue_id, event: selectedEvent });
  };

  if (loading || !selectedEvent || selectedEvent.id !== eventId) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  const event = selectedEvent;

  return (
    <Animated.ScrollView style={[styles.container, { opacity: fadeAnim }]}>
      <Image source={{ uri: event.banner_url }} style={styles.banner} />

      <View style={styles.body}>
        <View style={styles.categoryRow}>
          <Text style={styles.category}>{event.category.toUpperCase()}</Text>
        </View>

        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.date}>{formatEventDate(event.date)}</Text>
        <Text style={styles.description}>{event.description}</Text>

        <Text style={styles.sectionHeading}>Price Tiers</Text>
        <View style={styles.tiersRow}>
          {event.price_tiers.map((tier) => (
            <View key={tier.tier} style={[styles.tierCard, { borderColor: tier.color }]}>
              <Text style={[styles.tierName, { color: tier.color }]}>{tier.tier}</Text>
              <Text style={styles.tierPrice}>{formatPrice(tier.price)}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionHeading}>Availability</Text>
        <Text style={styles.availability}>
          🎟 {event.available_seats} of {event.total_seats} seats available
        </Text>
      </View>

      <TouchableOpacity style={styles.cta} onPress={handleChooseSeats}>
        <Text style={styles.ctaText}>Choose Seats →</Text>
      </TouchableOpacity>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  banner: { width: '100%', height: 240 },
  body: { padding: 20 },
  categoryRow: { marginBottom: 10 },
  category: {
    color: '#7C3AED',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: '#F1F5F9',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    lineHeight: 32,
  },
  date: { color: '#94A3B8', fontSize: 14, marginBottom: 16 },
  description: { color: '#CBD5E1', fontSize: 15, lineHeight: 24, marginBottom: 24 },
  sectionHeading: {
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  tiersRow: { flexDirection: 'row', gap: 12, marginBottom: 24, flexWrap: 'wrap' },
  tierCard: {
    backgroundColor: '#1E1E2E',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    minWidth: 90,
  },
  tierName: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  tierPrice: { color: '#F1F5F9', fontSize: 16, fontWeight: '800' },
  availability: { color: '#64EDBA', fontSize: 14, marginBottom: 24 },
  cta: {
    margin: 20,
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 40,
  },
  ctaText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F0F1A' },
});
