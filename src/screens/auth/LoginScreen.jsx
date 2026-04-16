import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { loginAndPersist } from '../../store/authSlice';
import api from '../../services/api';

function InputRow({ icon, ...props }) {
  return (
    <View style={inputStyles.wrapper}>
      <Ionicons name={icon} size={18} color="#6B7280" style={inputStyles.icon} />
      <TextInput style={inputStyles.field} placeholderTextColor="#6B7280" {...props} />
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 18,
    paddingHorizontal: 14,
  },
  icon: { marginRight: 10 },
  field: {
    flex: 1,
    color: '#F1F5F9',
    fontSize: 16,
    paddingVertical: 14,
  },
});

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { email } });
      const user = res.data[0];
      if (!user || user.password !== password) {
        Alert.alert('Login Failed', 'Invalid email or password.');
        return;
      }
      await dispatch(
        loginAndPersist({ user: { id: user.id, name: user.name, email: user.email }, token: user.token })
      );
    } catch (err) {
      Alert.alert('Error', 'Could not connect to server. Make sure mock API is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <Ionicons name="ticket" size={28} color="#7C3AED" />
          <Text style={styles.logoText}>Ticketly</Text>
        </View>

        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        <Text style={styles.label}>Email</Text>
        <InputRow
          icon="mail-outline"
          placeholder="om@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <InputRow
          icon="lock-closed-outline"
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="log-in-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.loginBtnText}>Sign In</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.switchText}>
            Don't have an account? <Text style={styles.link}>Register</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.hint}>
          <Ionicons name="information-circle-outline" size={14} color="#6B7280" style={{ marginRight: 6 }} />
          <Text style={styles.hintText}>Demo: om@example.com / password123</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F0F1A' },
  container: { padding: 24, paddingTop: 60 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 32 },
  logoText: { color: '#F1F5F9', fontSize: 22, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#F1F5F9', fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#94A3B8', fontSize: 15, marginBottom: 32 },
  label: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginBottom: 6 },
  loginBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  switchText: { color: '#94A3B8', textAlign: 'center', fontSize: 14 },
  link: { color: '#7C3AED', fontWeight: '700' },
  hint: {
    marginTop: 32,
    backgroundColor: '#1E1E2E',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#374151',
    flexDirection: 'row',
    alignItems: 'center',
  },
  hintText: { color: '#6B7280', fontSize: 12 },
});
