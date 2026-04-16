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
    <LinearGradient colors={['#EFD8BB', '#F7E3E0', '#EFD8BB']} style={styles.container}>
      <StatusBar barStyle="dark-content" />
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
          <Ionicons name="person-add-outline" size={20} color="#C74331" style={styles.btnIcon} />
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
    backgroundColor: '#C74331',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#C74331',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    color: '#2E2E2E',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 20,
  },
  tagline: {
    color: '#7A5C44',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 48,
  },
  loginBtn: {
    backgroundColor: '#C74331',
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
    borderColor: '#C74331',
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
    color: '#C74331',
    fontSize: 17,
    fontWeight: '700',
  },
});
