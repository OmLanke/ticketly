import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient colors={['#0F0F1A', '#1A0A2E', '#0F0F1A']} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Icon logo */}
        <View style={styles.logoCircle}>
          <Ionicons name="ticket" size={48} color="#FFF" />
        </View>

        <Text style={styles.appName}>Ticketly</Text>
        <Text style={styles.tagline}>
          Discover events.{'\n'}Pick your seat.{'\n'}Walk in with your phone.
        </Text>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => navigation.navigate('Login')}
        >
          <Ionicons name="log-in-outline" size={20} color="#FFF" style={styles.btnIcon} />
          <Text style={styles.loginBtnText}>Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerBtn}
          onPress={() => navigation.navigate('Register')}
        >
          <Ionicons name="person-add-outline" size={20} color="#7C3AED" style={styles.btnIcon} />
          <Text style={styles.registerBtnText}>Create Account</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    color: '#F1F5F9',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 20,
  },
  tagline: {
    color: '#94A3B8',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 48,
  },
  loginBtn: {
    backgroundColor: '#7C3AED',
    width: 280,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  registerBtn: {
    width: 280,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#7C3AED',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  btnIcon: { marginRight: 10 },
  loginBtnText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
  registerBtnText: {
    color: '#7C3AED',
    fontSize: 17,
    fontWeight: '700',
  },
});
