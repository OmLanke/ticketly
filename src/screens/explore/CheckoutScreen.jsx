import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useCart } from '../../context/CartContext';
import { createBooking } from '../../services/bookingsService';
import { saveTicket } from '../../store/ticketsSlice';
import { buildQRPayload } from '../../utils/qrHelper';
import { formatPrice } from '../../utils/priceCalculator';
import { formatEventDate } from '../../utils/dateFormatter';
import { scheduleEventReminders } from '../../services/notificationsService';

export default function CheckoutScreen({ route, navigation }) {
  const { event } = route.params;
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { selectedSeats, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) {
      Alert.alert('No seats selected', 'Please go back and select at least one seat.');
      return;
    }
    setLoading(true);
    try {
      const booking = {
        id: `bkg_${Date.now()}`,
        user_id: user.id,
        event_id: event.id,
        seats: selectedSeats.map((s) => s.id),
        total_amount: totalPrice,
        status: 'confirmed',
        created_at: new Date().toISOString(),
      };
      const qrPayload = buildQRPayload(booking, user.id);
      booking.qr_payload = qrPayload;
      booking.event_title = event.title;
      booking.event_date = event.date;

      await createBooking(booking);
      await dispatch(saveTicket(booking));
      // Schedule local reminders (24 h + 1 h before event) — non-blocking
      scheduleEventReminders(booking).catch(() => {});
      clearCart();

      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'MainTabs',
            state: {
              routes: [{ name: 'MyTickets' }],
              index: 1,
            },
          },
        ],
      });
      Alert.alert('Booking Confirmed! 🎉', 'Your ticket has been saved. Check My Tickets.');
    } catch (err) {
      Alert.alert('Booking Failed', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Review Your Booking</Text>

      <View style={styles.card}>
        <Text style={styles.eventTitle}>{event.title}</Text>
        <Text style={styles.eventDate}>{formatEventDate(event.date)}</Text>
      </View>

      <Text style={styles.sectionTitle}>Selected Seats</Text>
      <View style={styles.seatsGrid}>
        {selectedSeats.map((seat) => (
          <View key={seat.id} style={[styles.seatChip, { borderColor: seat.tierColor }]}>
            <Text style={[styles.seatId, { color: seat.tierColor }]}>{seat.id}</Text>
            <Text style={styles.seatTier}>{seat.tier}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalAmount}>{formatPrice(totalPrice)}</Text>
      </View>

      <View style={styles.paymentNote}>
        <Text style={styles.paymentNoteText}>
          💳 Mock payment — no real charges. This is a demo app.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]}
        onPress={handleConfirm}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.confirmBtnText}>Confirm & Get Ticket 🎟</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>← Back to Seat Map</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#F1F5F9', fontSize: 24, fontWeight: '800', marginBottom: 20 },
  card: {
    backgroundColor: '#1E1E2E',
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#374151',
  },
  eventTitle: { color: '#F1F5F9', fontSize: 17, fontWeight: '700', marginBottom: 6 },
  eventDate: { color: '#94A3B8', fontSize: 13 },
  sectionTitle: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginBottom: 12, letterSpacing: 0.5 },
  seatsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  seatChip: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  seatId: { fontSize: 15, fontWeight: '700' },
  seatTier: { color: '#6B7280', fontSize: 11, marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#374151',
  },
  totalLabel: { color: '#94A3B8', fontSize: 15 },
  totalAmount: { color: '#FCD34D', fontSize: 26, fontWeight: '800' },
  paymentNote: {
    backgroundColor: '#1E1E2E',
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
  },
  paymentNoteText: { color: '#6B7280', fontSize: 12, textAlign: 'center' },
  confirmBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 14,
  },
  confirmBtnDisabled: { backgroundColor: '#4B2D8A' },
  confirmBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  backBtn: { alignItems: 'center', padding: 12 },
  backBtnText: { color: '#94A3B8', fontSize: 14 },
});
