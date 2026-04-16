import React from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEvents } from '../../hooks/useEvents';
import CategoryFilter from '../../components/CategoryFilter';
import { formatEventDate } from '../../utils/dateFormatter';

const CATEGORY_META = {
  concert: { icon: 'musical-notes', color: '#10B981' },
  sports: { icon: 'american-football', color: '#F59E0B' },
  comedy: { icon: 'happy', color: '#F43F5E' },
  tech: { icon: 'hardware-chip', color: '#22C55E' },
  default: { icon: 'calendar', color: '#38BDF8' },
};

function getLowestPrice(event) {
  if (!event?.price_tiers?.length) return 0;
  return Math.min(...event.price_tiers.map((tier) => tier.price));
}

function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.default;
}

export default function EventListScreen({ navigation }) {
  const {
    events,
    loading,
    error,
    searchQuery,
    activeCategory,
    setSearchQuery,
    setActiveCategory,
  } = useEvents();

  const renderEventTile = ({ item, index }) => {
    const category = (item.category || 'default').toLowerCase();
    const meta = getCategoryMeta(category);
    const lowestPrice = getLowestPrice(item);

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
        activeOpacity={0.85}
        style={[styles.eventTile, { borderLeftColor: meta.color }]}
      >
        <View style={styles.eventHeaderRow}>
          <View style={[styles.categoryPill, { backgroundColor: `${meta.color}1F` }]}>
            <Ionicons name={meta.icon} size={14} color={meta.color} style={styles.pillIcon} />
            <Text style={[styles.categoryPillText, { color: meta.color }]}>
              {(item.category || 'other').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.indexTag}>#{String(index + 1).padStart(2, '0')}</Text>
        </View>

        <Text style={styles.eventTitle} numberOfLines={2}>{item.title}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={14} color="#93A3B8" style={styles.metaIcon} />
          <Text style={styles.metaText}>{formatEventDate(item.date)}</Text>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="ticket-outline" size={14} color="#5EEAD4" style={styles.metaIcon} />
          <Text style={styles.metaText}>{item.available_seats} seats left</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Starting from</Text>
          <Text style={styles.priceValue}>₹{lowestPrice.toLocaleString('en-IN')}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <>
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>TICKETLY LIVE</Text>
        <Text style={styles.heroTitle}>Pick your plan for tonight.</Text>
        <Text style={styles.heroSubtitle}>Clean, fast cards. No banners. Just events.</Text>
        <View style={styles.heroStatsRow}>
          <View style={[styles.heroStatBox, styles.heroStatLeft]}>
            <Text style={styles.heroStatValue}>{events.length}</Text>
            <Text style={styles.heroStatLabel}>Events</Text>
          </View>
          <View style={styles.heroStatBox}>
            <Text style={styles.heroStatValue}>{activeCategory === 'all' ? 'All' : activeCategory}</Text>
            <Text style={styles.heroStatLabel}>Filter</Text>
          </View>
        </View>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search by event title"
        placeholderTextColor="#6B7280"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <CategoryFilter activeCategory={activeCategory} onSelect={setActiveCategory} />
      {events.length > 0 && <Text style={styles.sectionTitle}>Browse Events</Text>}
    </>
  );

  if (loading && events.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Loading events...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Oops: {error}</Text>
        <Text style={styles.errorHint}>Make sure json-server is running on port 3001</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={events}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderEventTile}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyText}>No events found</Text>
          </View>
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1C' },
  list: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  hero: {
    backgroundColor: '#0E1633',
    borderWidth: 1,
    borderColor: '#1D2A59',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  heroEyebrow: {
    color: '#60A5FA',
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroTitle: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  heroSubtitle: {
    color: '#A5B4FC',
    fontSize: 13,
    marginBottom: 12,
  },
  heroStatsRow: {
    flexDirection: 'row',
  },
  heroStatBox: {
    flex: 1,
    backgroundColor: '#101A3B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E2F66',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  heroStatLeft: {
    marginRight: 8,
  },
  heroStatValue: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '700',
  },
  heroStatLabel: {
    color: '#93A3B8',
    fontSize: 11,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  searchInput: {
    backgroundColor: '#0F1838',
    borderRadius: 12,
    color: '#E2E8F0',
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#22326A',
  },
  sectionTitle: {
    color: '#D1D9F0',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 12,
  },
  eventTile: {
    backgroundColor: '#0E152F',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#374151',
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 12,
  },
  eventHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 100,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  pillIcon: {
    marginRight: 6,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  indexTag: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  eventTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaIcon: {
    marginRight: 6,
  },
  metaText: {
    color: '#9CB0D3',
    fontSize: 13,
  },
  priceRow: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1E294F',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    color: '#8DA2C8',
    fontSize: 12,
  },
  priceValue: {
    color: '#FDE68A',
    fontSize: 17,
    fontWeight: '800',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
    backgroundColor: '#070B1C',
  },
  loadingText: { color: '#9CB0D3', marginTop: 12, fontSize: 14 },
  errorText: { color: '#F87171', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  errorHint: { color: '#6B7280', fontSize: 13, textAlign: 'center', paddingHorizontal: 24 },
  emptyText: { color: '#9CB0D3', fontSize: 16 },
});
