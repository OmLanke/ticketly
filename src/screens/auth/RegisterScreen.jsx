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
      <Ionicons name={icon} size={18} color="#A08060" style={inputStyles.icon} />
      <TextInput style={inputStyles.field} placeholderTextColor="#A08060" {...props} />
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7E3E0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7A882',
    marginBottom: 18,
    paddingHorizontal: 14,
  },
  icon: { marginRight: 10 },
  field: {
    flex: 1,
    color: '#2E2E2E',
    fontSize: 16,
    paddingVertical: 14,
  },
});

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const check = await api.get('/users', { params: { email } });
      if (check.data.length > 0) {
        Alert.alert('Error', 'Email already registered.');
        return;
      }
      const newUser = {
        id: `usr_${Date.now()}`,
        name,
        email,
        password,
        token: `mock_jwt_${Date.now()}`,
      };
      await api.post('/users', newUser);
      await dispatch(
        loginAndPersist({
          user: { id: newUser.id, name: newUser.name, email: newUser.email },
          token: newUser.token,
        })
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
          <Ionicons name="ticket" size={28} color="#C74331" />
          <Text style={styles.logoText}>Ticketly</Text>
        </View>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join Ticketly and book your first event</Text>

        <Text style={styles.label}>Full Name</Text>
        <InputRow
          icon="person-outline"
          placeholder="Om Lanke"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email</Text>
        <InputRow
          icon="mail-outline"
          placeholder="you@example.com"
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

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.btnText}>Create Account</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.link}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EFD8BB' },
  container: { padding: 24, paddingTop: 60 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 32 },
  logoText: { color: '#2E2E2E', fontSize: 22, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#2E2E2E', fontSize: 28, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#7A5C44', fontSize: 15, marginBottom: 32 },
  label: { color: '#7A5C44', fontSize: 13, fontWeight: '600', marginBottom: 6 },
  btn: {
    backgroundColor: '#C74331',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  btnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  switchText: { color: '#7A5C44', textAlign: 'center', fontSize: 14 },
  link: { color: '#C74331', fontWeight: '700' },
});
