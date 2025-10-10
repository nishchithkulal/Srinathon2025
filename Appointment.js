// Appointment.js - MODIFIED FOR PERSISTENT COUNT VIA BACKEND & WAIT TIME
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';

const API_URL = 'http://10.229.171.72:5000';

// 2D Array: Doctor Names and Specializations (UNCHANGED)
const doctorInfo2D = [
  ["Dr. Ananya Rao", "Dr. Rohan Shetty", "Dr. Sneha Patil", "Dr. Karthik Menon", "Dr. Priya Sharma", "Dr. Aditya Verma", "Dr. Lakshmi Iyer", "Dr. Rajesh Gupta", "Dr. Neha Reddy", "Dr. Vikram Nair", "Dr. Arjun Pillai", "Dr. Meera Joshi", "Dr. Nitin Deshmukh", "Dr. Ritu Agarwal", "Dr. Suresh Kumar", "Dr. Kavya Nambiar", "Dr. Harish Bhat", "Dr. Pooja Khanna", "Dr. Abhinav Rao", "Dr. Shalini Mishra"],
  ["Cardiologist", "Orthopedic Surgeon", "Pediatrician", "Neurologist", "Dermatologist", "General Physician", "Gynecologist", "ENT Specialist", "Dentist", "Ophthalmologist", "Psychiatrist", "Endocrinologist", "Oncologist", "Radiologist", "Pulmonologist", "Physiotherapist", "Urologist", "Nutritionist", "Gastroenterologist", "Pathologist"]
];

// Doctor IDs array (to map with backend) (UNCHANGED)
const doctorIds = ["D001", "D002", "D003", "D004", "D005", "D006", "D007", "D008", "D009", "D010", "D011", "D012", "D013", "D014", "D015", "D016", "D017", "D018", "D019", "D020"];

// Hardcoded average time per patient (15 minutes)
const MINUTES_PER_PATIENT = 15;

export default function Appointment({ navigation }) {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [selectedDoctorIndex, setSelectedDoctorIndex] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  // State to hold current queue counts fetched from server
  const [patientCount, setPatientCount] = useState(Array(doctorIds.length).fill(0)); 
  const [loading, setLoading] = useState(false);

  // Function to format minutes into human-readable string (e.g., "1h 30m")
  const formatWaitTime = (totalMinutes) => {
    if (totalMinutes <= 0) return 'No Wait';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    let timeString = '';
    if (hours > 0) timeString += `${hours}h `;
    timeString += `${minutes}m`;
    return `~${timeString}`;
  };

  // 🔑 Fetch initial patient counts from the backend on component mount/focus
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/api/doctors/queue_counts`);
        const data = await response.json();

        // Check if the API call was successful and returned an array of the correct length
        if (response.ok && Array.isArray(data.counts) && data.counts.length === doctorIds.length) {
          setPatientCount(data.counts);
        } else if (response.ok) {
            console.error('API returned data, but format is incorrect:', data);
        }
      } catch (error) {
        console.error('Error fetching persistent queue counts:', error);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = navigation.addListener('focus', fetchCounts);
    fetchCounts();

    return unsubscribe;
  }, [navigation]);


  const handleSubmit = async () => {
    if (!selectedSlot || !patientName.trim() || !patientAge.trim() || selectedDoctorIndex === null) {
      Alert.alert('Error', 'Please fill all fields and select a doctor');
      return;
    }

    const slotLabel = [
      { id: 1, label: '9:00 AM - 11:00 AM' }, 
      { id: 2, label: '12:00 PM - 2:00 PM' }, 
      { id: 3, label: '3:00 PM - 5:00 PM' }
    ].find(s => s.id === selectedSlot)?.label || '';

    const doctorName = doctorInfo2D[0][selectedDoctorIndex];
    const doctorSpecialization = doctorInfo2D[1][selectedDoctorIndex];
    const doctorId = doctorIds[selectedDoctorIndex];

    setLoading(true);

    try {
        const response = await fetch(`${API_URL}/api/appointments/create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            doctor_id: doctorId,
            patient_name: patientName.trim(),
            patient_age: patientAge.trim(),
            specialization: doctorSpecialization,
            time_slot: selectedSlot,
            time_slot_label: slotLabel
          })
        });
        
        const responseData = await response.json();

        if (!response.ok || !responseData.ticketNumber) {
          Alert.alert('Booking Failed', responseData.message || 'Could not complete booking on the server.');
          return;
        }

        const ticketNumber = responseData.ticketNumber;
        const newTotalCount = responseData.newTotalCount; 

        // WAIT TIME CALCULATION
        const patientsAhead = newTotalCount - 1;
        const minutesToWait = patientsAhead * MINUTES_PER_PATIENT;
        const waitTimeMessage = `Estimated wait: ${formatWaitTime(minutesToWait)}`;
        
        // Update local state with the NEW total count from the server
        const updatedPatientCount = [...patientCount];
        updatedPatientCount[selectedDoctorIndex] = newTotalCount; 
        setPatientCount(updatedPatientCount); 

        // 🔑 FIX: Simplified Alert message formatting
        Alert.alert(
          'Appointment Booked Successfully!',
          `Ticket: ${ticketNumber}\nDoctor: ${doctorName} (${doctorSpecialization})\nSlot: ${slotLabel}\n\nQueue: ${patientsAhead} patients ahead.\n${waitTimeMessage}`,
          [{ 
            text: 'OK', 
            onPress: () => {
                navigation.navigate('Dashboard');
            }
          }]
        );

    } catch (error) {
        console.error('Network or server error during booking:', error);
        Alert.alert('Error', 'Cannot connect to server. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  // Display loading indicator while fetching initial counts
  if (loading && patientCount.every(count => count === 0)) {
    return (
      <View style={[styles.dashboardContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Loading current queues...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.dashboardContainer}>
      <Text style={styles.pageTitle}>Book Appointment</Text>

      <Text style={styles.sectionTitle}>Select Time Slot</Text>
      {[
        { id: 1, label: '9:00 AM - 11:00 AM' }, 
        { id: 2, label: '12:00 PM - 2:00 PM' }, 
        { id: 3, label: '3:00 PM - 5:00 PM' }
      ].map(slot => (
        <TouchableOpacity
          key={slot.id}
          style={[styles.slotButton, selectedSlot === slot.id && styles.slotButtonSelected]}
          onPress={() => setSelectedSlot(slot.id)}
          disabled={loading}
        >
          <Text style={[styles.slotText, selectedSlot === slot.id && styles.slotTextSelected]}>
            {slot.label}
          </Text>
        </TouchableOpacity>
      ))}

      {selectedSlot && (
        <View style={{ marginTop: 20 }}>
          <TextInput
            style={styles.input}
            placeholder="Patient's Name"
            placeholderTextColor="#aaa"
            value={patientName}
            onChangeText={setPatientName}
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="Patient's Age"
            placeholderTextColor="#aaa"
            keyboardType="numeric"
            value={patientAge}
            onChangeText={setPatientAge}
            editable={!loading}
          />

          {/* Dropdown for Doctor Selection */}
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowDropdown(!showDropdown)}
            disabled={loading}
          >
            <Text style={{ color: selectedDoctorIndex !== null ? '#fff' : '#aaa' }}>
              {selectedDoctorIndex !== null 
                ? `${doctorInfo2D[0][selectedDoctorIndex]} - ${doctorInfo2D[1][selectedDoctorIndex]}` 
                : 'Select Doctor'}
            </Text>
            <Text style={{ color: '#aaa' }}>{showDropdown ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {showDropdown && (
            <ScrollView style={styles.dropdownList} nestedScrollEnabled>
              {doctorInfo2D[0].map((doctorName, index) => {
                // Calculation for dropdown display
                const currentQueue = patientCount[index];
                const waitMinutes = currentQueue * MINUTES_PER_PATIENT;
                const waitText = formatWaitTime(waitMinutes);

                return (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => { 
                    setSelectedDoctorIndex(index); 
                    setShowDropdown(false); 
                  }}
                >
                  <Text style={styles.doctorDropdownText}>
                    {doctorName} - {doctorInfo2D[1][index]}
                  </Text>
                  <Text style={styles.patientCountText}>
                    Patients: {currentQueue} ({waitText})
                  </Text>
                </TouchableOpacity>
              );})}
            </ScrollView>
          )}

          {/* Show selected doctor info */}
          {selectedDoctorIndex !== null && (
            <View style={styles.selectedDoctorCard}>
              <Text style={styles.selectedDoctorTitle}>Selected Doctor</Text>
              <Text style={styles.selectedDoctorName}>
                {doctorInfo2D[0][selectedDoctorIndex]}
              </Text>
              <Text style={styles.selectedDoctorInfo}>
                Specialization: {doctorInfo2D[1][selectedDoctorIndex]}
              </Text>
              <Text style={styles.selectedDoctorInfo}>
                Current Patients: {patientCount[selectedDoctorIndex]}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.button,
              // Disable if fields are empty OR if loading is true
              (loading || !patientName.trim() || !patientAge.trim() || selectedDoctorIndex === null) && styles.buttonDisabled
            ]}
            onPress={handleSubmit}
            disabled={loading || !patientName.trim() || !patientAge.trim() || selectedDoctorIndex === null}
          >
            <Text style={styles.buttonText}>{loading ? 'Booking...' : 'Book Appointment'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#888', marginTop: 10 }]}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Back</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  dashboardContainer: { 
    flex: 1, 
    backgroundColor: '#0f172a', 
    padding: 20, 
    paddingTop: 40 
  },
  pageTitle: { 
    fontSize: 24, 
    color: '#fff', 
    fontWeight: 'bold', 
    marginBottom: 20 
  },
  sectionTitle: { 
    fontSize: 18, 
    color: '#fff', 
    fontWeight: 'bold', 
    marginBottom: 10 
  },
  slotButton: { 
    backgroundColor: '#1e293b', 
    padding: 12, 
    borderRadius: 10, 
    marginBottom: 10 
  },
  slotButtonSelected: { 
    backgroundColor: '#2563eb' 
  },
  slotText: { 
    color: '#fff' 
  },
  slotTextSelected: { 
    color: '#fff', 
    fontWeight: 'bold' 
  },
  input: { 
    backgroundColor: '#1e293b', 
    color: '#fff', 
    borderRadius: 10, 
    padding: 14, 
    marginBottom: 15 
  },
  dropdownButton: {
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dropdownList: { 
    maxHeight: 300, 
    backgroundColor: '#1e293b', 
    borderRadius: 10, 
    marginBottom: 15, 
    paddingVertical: 5 
  },
  dropdownItem: { 
    paddingVertical: 12, 
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155'
  },
  doctorDropdownText: {
    color: '#fff',
    fontSize: 15,
    marginBottom: 4
  },
  patientCountText: {
    color: '#60a5fa',
    fontSize: 12
  },
  selectedDoctorCard: {
    backgroundColor: '#1e293b',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb'
  },
  selectedDoctorTitle: {
    color: '#60a5fa',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8
  },
  selectedDoctorName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6
  },
  selectedDoctorInfo: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 3
  },
  button: { 
    backgroundColor: '#2563eb', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginTop: 10 
  },
  buttonDisabled: { 
    backgroundColor: '#1e293b', 
    opacity: 0.5 
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 16 
  }
});