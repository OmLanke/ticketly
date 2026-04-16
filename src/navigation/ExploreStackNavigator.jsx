import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import EventListScreen from '../screens/explore/EventListScreen';
import EventDetailScreen from '../screens/explore/EventDetailScreen';
import SeatMapScreen from '../screens/explore/SeatMapScreen';
import CheckoutScreen from '../screens/explore/CheckoutScreen';

const Stack = createStackNavigator();

/** Branded title shown on the EventList header */
function ExploreHeaderTitle() {
  return (
    <View style={styles.titleRow}>
      <Ionicons name="ticket" size={20} color="#C74331" />
      <Text style={styles.titleText}>Ticketly</Text>
    </View>
  );
}

export default function ExploreStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#EFD8BB', elevation: 0, shadowOpacity: 0 },
        headerTintColor: '#2E2E2E',
        headerTitleStyle: { fontWeight: '700' },
        cardStyle: { backgroundColor: '#EFD8BB', flex: 1 },
      }}
    >
      <Stack.Screen
        name="EventList"
        component={EventListScreen}
        options={{
          headerTitle: () => <ExploreHeaderTitle />,
          headerLeft: null,
        }}
      />
      <Stack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={({ navigation }) => ({
          title: 'Event Details',
          headerLeft: () => (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#2E2E2E"
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            />
          ),
        })}
      />
      <Stack.Screen
        name="SeatMap"
        component={SeatMapScreen}
        options={({ navigation }) => ({
          title: 'Choose Seats',
          headerLeft: () => (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#2E2E2E"
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            />
          ),
          headerRight: () => (
            <Ionicons name="map-outline" size={20} color="#C74331" style={styles.rightIcon} />
          ),
        })}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={({ navigation }) => ({
          title: 'Checkout',
          headerLeft: () => (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#2E2E2E"
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            />
          ),
          headerRight: () => (
            <Ionicons name="lock-closed-outline" size={18} color="#C74331" style={styles.rightIcon} />
          ),
        })}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    color: '#2E2E2E',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  backIcon: { marginLeft: 16 },
  rightIcon: { marginRight: 16 },
});
