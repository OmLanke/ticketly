import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { logoutAndClear } from '../../store/authSlice';
import { useTickets } from '../../hooks/useTickets';

const photoKey = (userId) => `profile_photo_${userId}`;

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { myTickets } = useTickets();
  const [photoUri, setPhotoUri] = useState(null);

  // Restore persisted photo on mount / user change
  useEffect(() => {
    if (!user?.id) return;
    AsyncStorage.getItem(photoKey(user.id)).then((uri) => {
      if (uri) setPhotoUri(uri);
    });
  }, [user?.id]);

  const persistPhoto = async (uri) => {
    setPhotoUri(uri);
    if (user?.id) {
      if (uri) {
        await AsyncStorage.setItem(photoKey(user.id), uri);
      } else {
        await AsyncStorage.removeItem(photoKey(user.id));
      }
    }
  };

  const handleLogout = () => {
    persistPhoto(null);
    dispatch(logoutAndClear());
  };

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Allow access to your photo library to set a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      persistPhoto(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Allow Ticketly to access your camera to take a profile photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      persistPhoto(result.assets[0].uri);
    }
  };

  const handleAvatarPress = () => {
    Alert.alert('Profile Photo', 'Choose an option', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Library', onPress: handlePickPhoto },
      ...(photoUri ? [{ text: 'Remove Photo', style: 'destructive', onPress: () => persistPhoto(null) }] : []),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
          <View style={styles.editBadge}>
            <Text style={styles.editBadgeText}>✏️</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{myTickets.length}</Text>
          <Text style={styles.statLabel}>Tickets Booked</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {myTickets.reduce((sum, t) => sum + (t.seats?.length || 0), 0)}
          </Text>
          <Text style={styles.statLabel}>Total Seats</Text>
        </View>
      </View>

      {/* Menu items */}
      <View style={styles.menu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('QRScanner')}
        >
          <Ionicons name="qr-code-outline" size={22} color="#7C3AED" style={styles.menuIcon} />
          <Text style={styles.menuLabel}>Scan QR (Admin)</Text>
          <Ionicons name="chevron-forward" size={18} color="#6B7280" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.openDrawer()}
        >
          <Ionicons name="menu-outline" size={22} color="#7C3AED" style={styles.menuIcon} />
          <Text style={styles.menuLabel}>More Options</Text>
          <Ionicons name="chevron-forward" size={18} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#F87171" style={{ marginRight: 8 }} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  avatarSection: { alignItems: 'center', paddingTop: 40, paddingBottom: 24 },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#7C3AED',
  },
  avatarInitial: { color: '#FFF', fontSize: 36, fontWeight: '800' },
  editBadge: {
    position: 'absolute',
    bottom: 14,
    right: -4,
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  editBadgeText: { fontSize: 11 },
  name: { color: '#F1F5F9', fontSize: 22, fontWeight: '700', marginBottom: 4 },
  email: { color: '#94A3B8', fontSize: 14 },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1E1E2E',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  statValue: { color: '#F1F5F9', fontSize: 28, fontWeight: '800' },
  statLabel: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
  menu: { paddingHorizontal: 20, marginBottom: 28 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#374151',
  },
  menuIcon: { marginRight: 14 },
  menuLabel: { flex: 1, color: '#F1F5F9', fontSize: 15, fontWeight: '600' },
  logoutBtn: {
    marginHorizontal: 20,
    backgroundColor: '#1E1E2E',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  logoutText: { color: '#F87171', fontSize: 16, fontWeight: '700' },
});
