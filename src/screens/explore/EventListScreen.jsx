import React from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEvents } from '../../hooks/useEvents';
import CategoryFilter from '../../components/CategoryFilter';
import EventCard from '../../components/EventCard';
import { formatEventDate } from '../../utils/dateFormatter';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FEATURED_CARD_WIDTH = SCREEN_WIDTH * 0.62; // narrower cards, clear peek of next

const CATEGORY_META = {
  concert: { icon: 'musical-notes', color: '#10B981' },
  sports:  { icon: 'american-football', color: '#C74331' },
  comedy:  { icon: 'happy', color: '#8B2F22' },
  tech:    { icon: 'hardware-chip', color: '#22C55E' },
  default: { icon: 'calendar', color: '#F2C335' },
};

function getLowestPrice(event) {
  if (!event?.price_tiers?.length) return 0;
  return Math.min(...event.price_tiers.map((t) => t.price));
}

function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.default;
}

/* ── Featured card (horizontal carousel) ── */
function FeaturedCard({ item, onPress }) {
  const meta = getCategoryMeta((item.category || 'default').toLowerCase());
  const lowestPrice = getLowestPrice(item);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.88}
      style={[styles.featuredCard, { width: FEATURED_CARD_WIDTH }]}
    >
      <Image
        source={{ uri: item.banner_url }}
        style={styles.featuredImage}
        resizeMode="cover"
      />
      {/* gradient-like overlay */}
      <View style={styles.featuredOverlay} />

      {/* category pill */}
      <View style={[styles.featuredPill, { backgroundColor: meta.color }]}>
        <Ionicons name={meta.icon} size={11} color="#FFF" style={{ marginRight: 4 }} />
        <Text style={styles.featuredPillText}>{(item.category || 'other').toUpperCase()}</Text>
      </View>

      {/* bottom info */}
      <View style={styles.featuredInfo}>
        <Text style={styles.featuredTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.featuredMeta}>
          <Ionicons name="calendar-outline" size={12} color="#EFD8BB" style={{ marginRight: 4 }} />
          <Text style={styles.featuredMetaText}>{formatEventDate(item.date)}</Text>
          <Text style={styles.featuredDot}> · </Text>
          <Text style={styles.featuredPrice}>₹{lowestPrice.toLocaleString('en-IN')}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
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

  // Top 4 events as featured (most available seats → hype)
  const featured = [...events].sort((a, b) => b.available_seats - a.available_seats).slice(0, 4);

  const renderHeader = () => (
    <>
      {/* ── Hero ── */}
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>TICKETLY LIVE</Text>
        <Text style={styles.heroTitle}>What's on tonight?</Text>
        <Text style={styles.heroSubtitle}>{events.length} events · tap to book instantly</Text>
      </View>

      {/* ── Search ── */}
      <View style={styles.searchWrapper}>
        <Ionicons name="search-outline" size={16} color="#A08060" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events…"
          placeholderTextColor="#A08060"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#A08060" />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Featured carousel (only when not filtering / searching) ── */}
      {featured.length > 0 && searchQuery === '' && activeCategory === 'all' && (
        <View style={styles.carouselSection}>
          <Text style={styles.sectionLabel}>Featured</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContent}
            snapToInterval={FEATURED_CARD_WIDTH + 12}
            decelerationRate="fast"
          >
            {featured.map((item) => (
              <FeaturedCard
                key={item.id}
                item={item}
                onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Category filter ── */}
      <CategoryFilter activeCategory={activeCategory} onSelect={setActiveCategory} />

      {events.length > 0 && (
        <Text style={styles.sectionLabel} numberOfLines={1}>
          {activeCategory === 'all' ? 'All Events' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
        </Text>
      )}
    </>
  );

  if (loading && events.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#C74331" />
        <Text style={styles.loadingText}>Loading events…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Ionicons name="cloud-offline-outline" size={48} color="#C74331" style={{ marginBottom: 12 }} />
        <Text style={styles.errorText}>Could not load events</Text>
        <Text style={styles.errorHint}>Make sure json-server is running on port 3001</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        data={events}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={36} color="#C7A882" style={{ marginBottom: 10 }} />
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
  container: { flex: 1, backgroundColor: '#EFD8BB' },
  list: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 32 },

  /* Hero */
  hero: {
    marginBottom: 14,
  },
  heroEyebrow: {
    color: '#C74331',
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginBottom: 6,
  },
  heroTitle: {
    color: '#2E2E2E',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    color: '#7A5C44',
    fontSize: 13,
  },

  /* Search */
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7E3E0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7A882',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    color: '#2E2E2E',
    fontSize: 15,
    padding: 0,
  },

  /* Section label */
  sectionLabel: {
    color: '#2E2E2E',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 4,
    letterSpacing: 0.2,
  },

  /* Featured carousel */
  carouselSection: { marginBottom: 16 },
  carouselContent: { paddingRight: 16 },
  featuredCard: {
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: '#2E2E2E',
  },
  featuredImage: {
    ...StyleSheet.absoluteFillObject,
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  featuredPill: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  featuredPillText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  featuredInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
  },
  featuredTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
    lineHeight: 22,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredMetaText: {
    color: '#EFD8BB',
    fontSize: 12,
  },
  featuredDot: {
    color: '#EFD8BB',
    fontSize: 12,
  },
  featuredPrice: {
    color: '#F2C335',
    fontSize: 12,
    fontWeight: '700',
  },

  /* States */
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
    backgroundColor: '#EFD8BB',
  },
  loadingText: { color: '#7A5C44', marginTop: 12, fontSize: 14 },
  errorText: { color: '#C74331', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  errorHint: { color: '#A08060', fontSize: 13, textAlign: 'center', paddingHorizontal: 32 },
  emptyBox: {
    alignItems: 'center',
    paddingTop: 48,
  },
  emptyText: { color: '#7A5C44', fontSize: 16 },
});
