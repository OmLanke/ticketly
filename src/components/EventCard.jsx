import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatEventDate } from '../utils/dateFormatter';

const CATEGORY_ICONS = {
  concert: 'musical-notes',
  sports: 'american-football',
  comedy: 'happy',
  tech: 'laptop',
  default: 'calendar',
};

export default function EventCard({ event, onPress }) {
  const lowestPrice = event.price_tiers
    ? Math.min(...event.price_tiers.map((t) => t.price))
    : 0;

  const categoryIcon = CATEGORY_ICONS[event.category] || CATEGORY_ICONS.default;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <Image
        source={{ uri: event.banner_url }}
        style={[styles.banner, { opacity: 1 }]}
        resizeMode="cover"
      />
      <View style={styles.categoryBadge}>
        <Ionicons name={categoryIcon} size={11} color="#FFF" style={{ marginRight: 4 }} />
        <Text style={styles.categoryText}>{(event.category ?? 'other').toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={13} color="#7A5C44" style={{ marginRight: 5 }} />
          <Text style={styles.date}>{formatEventDate(event.date)}</Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.seatsRow}>
            <Ionicons name="ticket-outline" size={13} color="#2E7D32" style={{ marginRight: 4 }} />
            <Text style={styles.seats}>{event.available_seats} seats left</Text>
          </View>
          <Text style={styles.price}>From ₹{lowestPrice.toLocaleString('en-IN')}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F7E3E0',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#C7A882',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#C7A882',
  },
  banner: {
    width: '100%',
    height: 180,
    opacity: 1,
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#C74331',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  info: {
    padding: 14,
  },
  title: {
    color: '#2E2E2E',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  date: {
    color: '#7A5C44',
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seats: {
    color: '#2E7D32',
    fontSize: 13,
  },
  price: {
    color: '#F2C335',
    fontSize: 14,
    fontWeight: '700',
  },
});
