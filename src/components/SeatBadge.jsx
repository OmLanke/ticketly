import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * SeatBadge — shows a seat ID with tier color and status.
 * Props: id (string), tier (string), status ("available"|"booked"|"selected")
 */
export default function SeatBadge({ id, tier, status, size = 'md' }) {
  const tierColors = {
    Gold: '#FFD700',
    Silver: '#C0C0C0',
    General: '#4A90D9',
  };

  const bgColor =
    status === 'booked'
      ? '#555'
      : status === 'selected'
      ? '#00E676'
      : (tierColors[tier] || '#4A90D9');

  const textColor = status === 'selected' ? '#000' : status === 'booked' ? '#888' : '#000';

  const sizeStyle = size === 'sm' ? styles.sm : styles.md;

  return (
    <View style={[styles.badge, sizeStyle, { backgroundColor: bgColor }]}>
      <Text style={[styles.label, { color: textColor }]}>{id}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 3,
  },
  md: {
    width: 40,
    height: 36,
  },
  sm: {
    width: 28,
    height: 24,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
  },
});
