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
      <Ionicons name="help-buoy" size={48} color="#7C3AED" style={{ marginBottom: 16 }} />
      <Text style={styles.title}>Help & Support</Text>
      <Text style={styles.body}>For assistance, contact support@ticketly.app</Text>
    </View>
  );
}

function PastEventsScreen() {
  return (
    <View style={styles.screen}>
      <Ionicons name="time" size={48} color="#7C3AED" style={{ marginBottom: 16 }} />
      <Text style={styles.title}>Past Events</Text>
      <Text style={styles.body}>Completed events will appear here.</Text>
    </View>
  );
}

function ProfileDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerStyle: { backgroundColor: '#1E1E2E' },
        drawerActiveTintColor: '#7C3AED',
        drawerInactiveTintColor: '#94A3B8',
        drawerActiveBackgroundColor: '#2D1B69',
        headerStyle: { backgroundColor: '#0F0F1A' },
        headerTintColor: '#F1F5F9',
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
          headerStyle: { backgroundColor: '#0F0F1A' },
          headerTintColor: '#F1F5F9',
          headerTitleStyle: { fontWeight: '700' },
          headerLeft: ({ onPress }) => (
            <Ionicons
              name="arrow-back"
              size={24}
              color="#F1F5F9"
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
  screen: { flex: 1, backgroundColor: '#0F0F1A', padding: 24, justifyContent: 'center', alignItems: 'center' },
  title: { color: '#F1F5F9', fontSize: 22, fontWeight: '700', marginBottom: 12 },
  body: { color: '#94A3B8', fontSize: 15, textAlign: 'center' },
});
