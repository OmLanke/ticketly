import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ExploreStackNavigator from './ExploreStackNavigator';
import MyTicketsScreen from '../screens/tickets/MyTicketsScreen';
import TicketDetailScreen from '../screens/tickets/TicketDetailScreen';
import ProfileDrawerNavigator from './ProfileDrawerNavigator';
import { createStackNavigator } from '@react-navigation/stack';

const Tab = createBottomTabNavigator();
const TicketsStack = createStackNavigator();

function TicketsNavigator() {
  return (
    <TicketsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#EFD8BB', elevation: 0, shadowOpacity: 0 },
        headerTintColor: '#2E2E2E',
        headerTitleStyle: { fontWeight: '700' },
        cardStyle: { backgroundColor: '#EFD8BB', flex: 1 },
        headerLeft: ({ onPress }) =>
          onPress ? (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#2E2E2E"
              style={{ marginLeft: 16 }}
              onPress={onPress}
            />
          ) : null,
      }}
    >
      <TicketsStack.Screen
        name="MyTickets"
        component={MyTicketsScreen}
        options={{
          title: 'My Tickets',
          headerLeft: null,
          headerRight: () => (
            <Ionicons name="ticket-outline" size={20} color="#C74331" style={{ marginRight: 16 }} />
          ),
        }}
      />
      <TicketsStack.Screen
        name="TicketDetail"
        component={TicketDetailScreen}
        options={{
          title: 'Ticket',
          headerRight: () => (
            <Ionicons name="qr-code-outline" size={20} color="#C74331" style={{ marginRight: 16 }} />
          ),
        }}
      />
    </TicketsStack.Navigator>
  );
}

const TAB_ICONS = {
  Explore:    { focused: 'compass',         outline: 'compass-outline' },
  MyTickets:  { focused: 'ticket',          outline: 'ticket-outline' },
  ProfileTab: { focused: 'person-circle',   outline: 'person-circle-outline' },
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#EFD8BB',
          borderTopColor: '#C7A882',
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: '#C74331',
        tabBarInactiveTintColor: '#A08060',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name];
          const name = focused ? iconSet.focused : iconSet.outline;
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Explore"    component={ExploreStackNavigator} options={{ title: 'Explore' }} />
      <Tab.Screen name="MyTickets"  component={TicketsNavigator}      options={{ title: 'My Tickets' }} />
      <Tab.Screen name="ProfileTab" component={ProfileDrawerNavigator} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
