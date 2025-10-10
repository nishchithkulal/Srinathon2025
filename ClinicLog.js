// ClinicLog.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TextInput, TouchableOpacity, Alert } from 'react-native';
import Constants from 'expo-constants';

const API_URL = 'http://10.229.171.72:5000';

export default function ClinicLog({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Enter username and password');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/clinic/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        const clinic = data?.clinic;
        if (clinic) {
          navigation.navigate('ClinicDash', { clinic }); // Pass full clinic info
        } else {
          Alert.alert('Error', 'Invalid server response');
        }
      } else {
        Alert.alert('Login failed', data?.message || 'Invalid credentials');
      }
    } catch (e) {
      console.error('Clinic login error:', e);
      Alert.alert('Error', 'Cannot connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>Clinic Login</Text>
      <View style={styles.form}>
        <Text style={styles.label}>Username</Text>
        <TextInput style={styles.input} placeholder="Enter username" placeholderTextColor="#999" value={username} onChangeText={setUsername} editable={!loading} />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder="Enter password" placeholderTextColor="#999" secureTextEntry value={password} onChangeText={setPassword} editable={!loading} />
        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7fa', paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  form: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 16, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0', color: '#333', marginBottom: 16 },
  button: { marginTop: 4, borderRadius: 12, backgroundColor: '#667eea', paddingVertical: 14, alignItems: 'center' },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
