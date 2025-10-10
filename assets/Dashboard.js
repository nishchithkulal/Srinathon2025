// Dashboard.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

export default function Dashboard({ navigation }) {
  return (
    <ScrollView
      style={styles.dashboardContainer}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.pageTitle}>Dashboard</Text>

      <DemoInstructions />

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Appointment')}
      >
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function DemoInstructions() {
  const [activeStep, setActiveStep] = useState(null);

  const steps = [
    {
      number: 1,
      title: 'Click on Book Appointment',
      description:
        'Navigate to the Book Appointment section from the dashboard to start scheduling your visit.',
    },
    {
      number: 2,
      title: 'Select the Time Slot',
      description:
        'Choose your preferred time slot: 9:00 AM - 11:00 AM, 12:00 PM - 2:00 PM, or 3:00 PM - 5:00 PM.',
    },
    {
      number: 3,
      title: 'Fill the Details',
      description:
        'Enter the patient’s name and age in the provided fields. Make sure all information is accurate.',
    },
    {
      number: 4,
      title: 'Choose the Healthcare Domain',
      description:
        'Select the appropriate specialist type from the dropdown menu based on your medical needs.',
    },
  ];

  return (
    <View style={styles.instructionsContainer}>
      <Text style={styles.instructionsTitle}>Demo Guide 🎯</Text>
      <Text style={styles.instructionsSubtitle}>Tap any step to view details</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.stepsContainer}
      >
        {steps.map((step) => (
          <TouchableOpacity
            key={step.number}
            style={[
              styles.stepCircle,
              activeStep === step.number && styles.stepCircleActive,
            ]}
            onPress={() =>
              setActiveStep(activeStep === step.number ? null : step.number)
            }
          >
            <Text
              style={[
                styles.stepNumber,
                activeStep === step.number && styles.stepNumberActive,
              ]}
            >
              {step.number}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {activeStep && (
        <View style={styles.stepDetail}>
          <Text style={styles.stepTitle}>{steps[activeStep - 1].title}</Text>
          <Text style={styles.stepDescription}>
            {steps[activeStep - 1].description}
          </Text>

          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBar,
                { width: `${(activeStep / steps.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {activeStep}/{steps.length}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dashboardContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  instructionsContainer: {
    backgroundColor: '#1e293b',
    padding: 16,                 
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
    marginTop: 150,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginBottom: 8,
    textAlign: 'center',
  },
  instructionsSubtitle: {
    color: '#94a3b8',
    marginBottom: 12,
    textAlign: 'center',
  },
  stepsContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignSelf: 'center',
  },
  stepCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  stepCircleActive: {
    backgroundColor: '#3b82f6',
    transform: [{ scale: 1.1 }],
  },
  stepNumber: {
    color: '#cbd5e1',
    fontWeight: 'bold',
    fontSize: 18,
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepDetail: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#3b82f6',
    padding: 14,
    borderRadius: 10,
  },
  stepTitle: {
    color: '#f1f5f9',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    color: '#cbd5e1',
    marginBottom: 10,
    textAlign: 'center',
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#334155',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#3b82f6',
  },
  progressText: {
    color: '#94a3b8',
    textAlign: 'right',
    fontSize: 12,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
