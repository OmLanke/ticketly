import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

/**
 * BookingCounter — a simple +/- counter demonstrating useState + event handling.
 * Props: label (string), min (number), max (number), onChange (callback)
 */
export default function BookingCounter({
  label = 'Tickets',
  min = 1,
  max = 10,
  initial = 1,
  onChange,
}) {
  const [count, setCount] = useState(initial);

  const increment = () => {
    if (count < max) {
      const next = count + 1;
      setCount(next);
      onChange && onChange(next);
    }
  };

  const decrement = () => {
    if (count > min) {
      const next = count - 1;
      setCount(next);
      onChange && onChange(next);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.btn, count <= min && styles.btnDisabled]}
          onPress={decrement}
          disabled={count <= min}
        >
          <Text style={styles.btnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.count}>{count}</Text>
        <TouchableOpacity
          style={[styles.btn, count >= max && styles.btnDisabled]}
          onPress={increment}
          disabled={count >= max}
        >
          <Text style={styles.btnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    backgroundColor: '#374151',
  },
  btnText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 24,
  },
  count: {
    color: '#F1F5F9',
    fontSize: 18,
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'center',
  },
});
