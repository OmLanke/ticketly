import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProfileScreen from '../screens/profile/ProfileScreen';
import QRScannerScreen from '../screens/profile/QRScannerScreen';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

function HelpScreen() {
  return (
    <View style={styles.screen}>
      <Ionicons name="help-buoy" size={48} color="#C74331" style={{ marginBottom: 16 }} />
      <Text style={styles.title}>Help & Support</Text>
      <Text style={styles.body}>For assistance, contact support@ticketly.app</Text>
    </View>
  );
}

function PastEventsScreen() {
  return (
    <View style={styles.screen}>
      <Ionicons name="time" size={48} color="#C74331" style={{ marginBottom: 16 }} />
      <Text style={styles.title}>Past Events</Text>
      <Text style={styles.body}>Completed events will appear here.</Text>
    </View>
  );
}

function ProfileDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerStyle: { backgroundColor: '#F7E3E0' },
        drawerActiveTintColor: '#C74331',
        drawerInactiveTintColor: '#7A5C44',
        drawerActiveBackgroundColor: '#F2C33530',
        headerStyle: { backgroundColor: '#EFD8BB' },
        headerTintColor: '#2E2E2E',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Drawer.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'My Profile',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-circle-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="PastEvents"
        component={PastEventsScreen}
        options={{
          title: 'Past Events',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="time-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Help"
        component={HelpScreen}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="help-circle-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

export default function ProfileDrawerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileDrawer" component={ProfileDrawer} />
      <Stack.Screen
        name="QRScanner"
        component={QRScannerScreen}
        options={{
          headerShown: true,
          title: 'QR Scanner',
          headerStyle: { backgroundColor: '#EFD8BB' },
          headerTintColor: '#2E2E2E',
          headerTitleStyle: { fontWeight: '700' },
          headerLeft: ({ onPress }) => (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#2E2E2E"
              style={{ marginLeft: 16 }}
              onPress={onPress}
            />
          ),
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EFD8BB', padding: 24, justifyContent: 'center', alignItems: 'center' },
  title: { color: '#2E2E2E', fontSize: 22, fontWeight: '700', marginBottom: 12 },
  body: { color: '#7A5C44', fontSize: 15, textAlign: 'center' },
});
