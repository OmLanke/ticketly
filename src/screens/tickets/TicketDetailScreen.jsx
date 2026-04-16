import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import QRTicket from '../../components/QRTicket';
import { formatEventDate } from '../../utils/dateFormatter';
import { formatPrice } from '../../utils/priceCalculator';

export default function TicketDetailScreen({ route }) {
  const { ticket } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Your Ticket</Text>

      <QRTicket ticket={ticket} animate />

      <View style={styles.detailCard}>
        <Text style={styles.eventTitle}>{ticket.event_title || ticket.event_id}</Text>
        {ticket.event_date && (
          <Text style={styles.date}>{formatEventDate(ticket.event_date)}</Text>
        )}

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.label}>Booking ID</Text>
          <Text style={styles.value}>{ticket.id}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Seats</Text>
          <Text style={styles.value}>{ticket.seats?.join(', ')}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Amount Paid</Text>
          <Text style={[styles.value, styles.amount]}>{formatPrice(ticket.total_amount)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Status</Text>
          <Text style={[styles.value, styles.confirmed]}>{ticket.status?.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          📱 This ticket works offline. Show the QR code at the venue entry gate.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#F1F5F9', fontSize: 24, fontWeight: '800', marginBottom: 20 },
  detailCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#374151',
  },
  eventTitle: { color: '#F1F5F9', fontSize: 18, fontWeight: '700', marginBottom: 6 },
  date: { color: '#94A3B8', fontSize: 13, marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#374151', marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  label: { color: '#6B7280', fontSize: 13 },
  value: { color: '#F1F5F9', fontSize: 13, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  amount: { color: '#FCD34D' },
  confirmed: { color: '#34D399' },
  notice: {
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  noticeText: { color: '#94A3B8', fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
