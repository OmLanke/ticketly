import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

export default function QRTicket({ ticket, animate = true }) {
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animate]);

  if (!ticket) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
      ]}
    >
      <View style={styles.qrWrapper}>
        <QRCode
          value={ticket.qr_payload || JSON.stringify({ bookingId: ticket.id })}
          size={200}
          backgroundColor="#FFF"
          color="#000"
        />
      </View>
      <Text style={styles.bookingId}>#{ticket.id}</Text>
      <Text style={styles.hint}>Tap to enlarge · Show at venue entry</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F7E3E0',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C7A882',
  },
  qrWrapper: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 16,
  },
  bookingId: {
    color: '#7A5C44',
    fontSize: 13,
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  hint: {
    color: '#A08060',
    fontSize: 12,
  },
});
