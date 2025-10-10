// app.js
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Animated,
  StatusBar,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Constants from 'expo-constants';

// Resolve API URL across environments
const resolveApiUrl = () => {
  const envUrl =
    Constants?.expoConfig?.extra?.apiUrl ||
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.API_URL;
  if (envUrl) return envUrl;
  if (Platform.OS === 'android') return 'http://10.0.2.2:5000';
  return 'http://localhost:5000';
};
const API_URL = 'http://10.229.171.72:5000';

function LoginScreen({ navigation }) {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [showMenu, setShowMenu] = useState(false);
  const [userName, setUserName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => setShowSplash(false));
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async () => {
     if (!userName.trim() || !phoneNumber.trim()) {
    Alert.alert('Error', 'Please fill in all fields');
    return;
    }
     if (phoneNumber.length !== 10 || !/^\d{10}$/.test(phoneNumber.trim())) {
    Alert.alert('Error', 'Please enter a valid 10-digit phone number');
     return;
     }
    
    setLoading(true);
     try {
     const userData = {
     name: userName.trim(),
    phone_number: phoneNumber.trim(), // Use a standard key for the backend
    };
    
     console.log('Submitting patient registration:', userData);
    
    const response = await fetch(`${API_URL}/api/register_patient`, {
    method: 'POST',
    headers: {
    'Content-Type': 'application/json',
     },
     body: JSON.stringify(userData),
     });
    
     const responseData = await response.json();
    
    if (!response.ok) {
    // Handle server-side errors (e.g., phone number already exists)
    const errorMessage = responseData.message || `Server error: ${response.status} ${response.statusText}`;
    console.error('API Error:', errorMessage, responseData);
    Alert.alert('Registration Failed', errorMessage);
    return; 
    }
    
    console.log('Registration successful. Server response:', responseData);
     // If your backend returns the patient object with an _id, you can capture it here
    const patientId = responseData.patient ? responseData.patient._id : null;
   
     // MODIFIED LINE: Pass user details as navigation parameters
    navigation.navigate('Dashboard', { 
                patientName: userData.name, 
                patientPhone: userData.phone_number,
                patientId: patientId
            });
     } catch (error) {
     console.error('Network or other error:', error);
     Alert.alert('Error', 'Cannot connect to server. Check your network or API settings.');
    } finally {
     setLoading(false);
     }
     };

  const handleDoctorLogin = () => {
    setShowMenu(false);
    navigation.navigate('DocLog');
  };

  const handleManagementLogin = () => {
    setShowMenu(false);
    navigation.navigate('ClinicLog');
  };

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb']}
          style={styles.splashGradient}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.splashText}>MediQueue</Text>
            <View style={styles.pulseCircle} />
          </Animated.View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MediQueue</Text>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowMenu(true)}
        >
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </TouchableOpacity>
      </View>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuDropdown}>
            <TouchableOpacity style={styles.menuItem} onPress={handleDoctorLogin}>
              <Text style={styles.menuItemText}>Doctor Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleManagementLogin}
            >
              <Text style={styles.menuItemText}>Management Login</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.formContainer}>
        <LinearGradient colors={['#ffffff', '#f8f9ff']} style={styles.formCard}>
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>🏥</Text>
            </View>
          </View>

          <Text style={styles.welcomeText}>Sign in to continue</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>User Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor="#999"
              value={userName}
              onChangeText={setUserName}
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              maxLength={10}
              editable={!loading}
            />
          </View>

          {/* ✅ Single Submit Button */}
          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={loading}
          >
            <LinearGradient
              colors={loading ? ['#ccc', '#999'] : ['#667eea', '#764ba2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.loginGradient}
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'Processing...' : 'Submit'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            By continuing, you agree to our Terms & Privacy Policy
          </Text>
        </LinearGradient>
      </View>
    </View>
  );
}

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" getComponent={() => require('./Home').default} />
        <Stack.Screen
          name="Dashboard"
          getComponent={() => require('./assets/Dashboard').default}
        />
        <Stack.Screen name="DocLog" getComponent={() => require('./DocLog').default} />
        <Stack.Screen
          name="DoctorDash"
          getComponent={() => require('./DoctorDash').default}
        />
        <Stack.Screen
          name="ClinicLog"
          getComponent={() => require('./ClinicLog').default}
        />
        <Stack.Screen
          name="ClinicDash"
          getComponent={() => require('./ClinicDash').default}
        />
        <Stack.Screen
          name="Appointment"
          getComponent={() => require('./Appointment').default}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Styles remain unchanged
const styles = StyleSheet.create({
  splashContainer: { flex: 1 },
  splashGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  splashText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  pulseCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -50,
    marginTop: -50,
  },
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#667eea', letterSpacing: 1 },
  menuButton: { padding: 8 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#333', marginVertical: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  menuDropdown: {
    position: 'absolute',
    top: 80,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 150,
  },
  menuItem: { padding: 16 },
  menuItemText: { fontSize: 16, color: '#333', fontWeight: '600' },
  formContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  formCard: {
    width: '100%',
    borderRadius: 24,
    padding: 30,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  iconContainer: { alignItems: 'center', marginBottom: 20 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: { fontSize: 40 },
  welcomeText: { fontSize: 28, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 8 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#333',
  },
  loginButton: { marginTop: 10, marginBottom: 20, borderRadius: 12, overflow: 'hidden' },
  loginButtonDisabled: { opacity: 0.7 },
  loginGradient: { paddingVertical: 16, alignItems: 'center' },
  loginButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  footerText: { fontSize: 12, color: '#999', textAlign: 'center', lineHeight: 18 },
});