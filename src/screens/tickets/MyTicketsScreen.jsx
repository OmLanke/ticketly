import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTickets } from '../../hooks/useTickets';
import { formatEventDate } from '../../utils/dateFormatter';
import { formatPrice } from '../../utils/priceCalculator';

export default function MyTicketsScreen({ navigation }) {
  const { myTickets } = useTickets();

  const renderTicket = ({ item }) => (
    <TouchableOpacity
      style={styles.ticketCard}
      onPress={() => navigation.navigate('TicketDetail', { ticket: item })}
    >
      <View style={styles.ticketLeft}>
        <View style={styles.qrThumb}>
          <Text style={styles.qrIcon}>⬛</Text>
        </View>
      </View>
      <View style={styles.ticketRight}>
        <Text style={styles.eventTitle} numberOfLines={1}>
          {item.event_title || item.event_id}
        </Text>
        <Text style={styles.eventDate}>
          {item.event_date ? formatEventDate(item.event_date) : ''}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.seats}>{item.seats?.length} seat(s)</Text>
          <Text style={styles.amount}>{formatPrice(item.total_amount)}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            item.status === 'confirmed' ? styles.confirmed : styles.pending,
          ]}
        >
          <Text style={styles.statusText}>{item.status?.toUpperCase()}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Tickets</Text>
      <FlatList
        data={myTickets}
        keyExtractor={(item) => item.id}
        renderItem={renderTicket}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎟️</Text>
            <Text style={styles.emptyText}>No tickets yet</Text>
            <Text style={styles.emptyHint}>Book an event to see your tickets here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  heading: { color: '#F1F5F9', fontSize: 24, fontWeight: '800', padding: 20, paddingBottom: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  ticketCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#374151',
  },
  ticketLeft: {
    backgroundColor: '#7C3AED',
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrThumb: { alignItems: 'center' },
  qrIcon: { fontSize: 32 },
  ticketRight: { flex: 1, padding: 14 },
  eventTitle: { color: '#F1F5F9', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  eventDate: { color: '#94A3B8', fontSize: 12, marginBottom: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  seats: { color: '#94A3B8', fontSize: 12 },
  amount: { color: '#FCD34D', fontSize: 13, fontWeight: '700' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  confirmed: { backgroundColor: '#064E3B' },
  pending: { backgroundColor: '#78350F' },
  statusText: { color: '#FFF', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { color: '#F1F5F9', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyHint: { color: '#6B7280', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
});
