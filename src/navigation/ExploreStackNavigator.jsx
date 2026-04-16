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
      <Ionicons name="ticket" size={20} color="#7C3AED" />
      <Text style={styles.titleText}>Ticketly</Text>
    </View>
  );
}

export default function ExploreStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0F0F1A', elevation: 0, shadowOpacity: 0 },
        headerTintColor: '#F1F5F9',
        headerTitleStyle: { fontWeight: '700' },
        cardStyle: { backgroundColor: '#0F0F1A', flex: 1 },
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
              color="#F1F5F9"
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
              color="#F1F5F9"
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            />
          ),
          headerRight: () => (
            <Ionicons name="map-outline" size={20} color="#7C3AED" style={styles.rightIcon} />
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
              color="#F1F5F9"
              style={styles.backIcon}
              onPress={() => navigation.goBack()}
            />
          ),
          headerRight: () => (
            <Ionicons name="lock-closed-outline" size={18} color="#7C3AED" style={styles.rightIcon} />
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
    color: '#F1F5F9',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  backIcon: { marginLeft: 16 },
  rightIcon: { marginRight: 16 },
});
