// DoctorDash.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function DoctorDash({ route }) {
  const { doctor } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>Welcome, {doctor.name}</Text>
      <Text style={styles.info}>Specialization: {doctor.specialization}</Text>
      <Text style={styles.info}>Clinic: {doctor.clinic_name}</Text>
      <Text style={styles.info}>Contact: {doctor.clinic_contact}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  name: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  info: { fontSize: 18, marginBottom: 8 },
});
