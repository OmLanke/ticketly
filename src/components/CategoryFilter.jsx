import React from 'react';
import { ScrollView, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = [
  { id: 'all',     label: 'All',     icon: 'apps-outline' },
  { id: 'concert', label: 'Concert', icon: 'musical-notes-outline' },
  { id: 'sports',  label: 'Sports',  icon: 'american-football-outline' },
  { id: 'comedy',  label: 'Comedy',  icon: 'happy-outline' },
  { id: 'tech',    label: 'Tech',    icon: 'laptop-outline' },
];

export default function CategoryFilter({ activeCategory, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onSelect(cat.id)}
          >
            <Ionicons
              name={cat.icon}
              size={14}
              color={active ? '#FFF' : '#7A5C44'}
              style={styles.icon}
            />
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 0,
    paddingVertical: 8,
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F7E3E0',
    borderWidth: 1,
    borderColor: '#C7A882',
    gap: 6,
  },
  chipActive: {
    backgroundColor: '#C74331',
    borderColor: '#C74331',
  },
  icon: {},
  chipText: {
    color: '#7A5C44',
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFF',
  },
});
