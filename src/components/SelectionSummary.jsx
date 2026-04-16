import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/priceCalculator';

export default function SelectionSummary({ onProceed }) {
  const { selectedSeats, totalPrice, removeSeat } = useCart();

  if (selectedSeats.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Selected Seats</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.seatsRow}>
        {selectedSeats.map((seat) => (
          <TouchableOpacity
            key={seat.id}
            style={[styles.seatChip, { borderColor: seat.tierColor }]}
            onPress={() => removeSeat(seat.id)}
          >
            <Text style={[styles.seatId, { color: seat.tierColor }]}>{seat.id}</Text>
            <Text style={styles.removeHint}>✕</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>{formatPrice(totalPrice)}</Text>
        </View>
        <TouchableOpacity style={styles.proceedBtn} onPress={onProceed}>
          <Text style={styles.proceedText}>Proceed to Checkout →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E1E2E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  heading: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  seatsRow: {
    marginBottom: 14,
  },
  seatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  seatId: {
    fontWeight: '700',
    fontSize: 13,
    marginRight: 6,
  },
  removeHint: {
    color: '#6B7280',
    fontSize: 11,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    color: '#94A3B8',
    fontSize: 12,
  },
  totalAmount: {
    color: '#FCD34D',
    fontSize: 22,
    fontWeight: '800',
  },
  proceedBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
  },
  proceedText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
