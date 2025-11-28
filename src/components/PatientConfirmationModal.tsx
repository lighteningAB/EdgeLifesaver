import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {Patient} from '../models/patient';

interface PatientConfirmationModalProps {
  visible: boolean;
  matches: Array<{patient: Patient; similarity: number}>;
  onConfirm: (patient: Patient) => void;
  onReject: () => void;
}

export const PatientConfirmationModal: React.FC<PatientConfirmationModalProps> = ({
  visible,
  matches,
  onConfirm,
  onReject,
}) => {
  if (matches.length === 0) {
    return null;
  }

  const bestMatch = matches[0];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onReject}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Patient Match Found</Text>
          <Text style={styles.subtitle}>
            We found a similar patient in our database:
          </Text>

          <ScrollView style={styles.matchContainer}>
            <View style={styles.matchCard}>
              <Text style={styles.matchLabel}>Name:</Text>
              <Text style={styles.matchValue}>{bestMatch.patient.name}</Text>

              <Text style={styles.matchLabel}>Date of Birth:</Text>
              <Text style={styles.matchValue}>
                {new Date(bestMatch.patient.dateOfBirth).toLocaleDateString()}
              </Text>

              <Text style={styles.matchLabel}>Match Confidence:</Text>
              <Text style={styles.matchValue}>
                {(bestMatch.similarity * 100).toFixed(1)}%
              </Text>
            </View>

            {matches.length > 1 && (
              <View style={styles.otherMatchesContainer}>
                <Text style={styles.otherMatchesTitle}>
                  Other potential matches:
                </Text>
                {matches.slice(1, 3).map((match, index) => (
                  <View key={match.patient.id} style={styles.otherMatchCard}>
                    <Text style={styles.otherMatchText}>
                      {match.patient.name} -{' '}
                      {(match.similarity * 100).toFixed(1)}%
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={() => onConfirm(bestMatch.patient)}>
              <Text style={styles.confirmButtonText}>
                Yes, this is the patient
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.rejectButton]}
              onPress={onReject}>
              <Text style={styles.rejectButtonText}>No, create new patient</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  matchContainer: {
    maxHeight: 300,
    marginBottom: 16,
  },
  matchCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  matchLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
  },
  matchValue: {
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  otherMatchesContainer: {
    marginTop: 12,
  },
  otherMatchesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  otherMatchCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  otherMatchText: {
    fontSize: 14,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  rejectButton: {
    backgroundColor: '#f0f0f0',
  },
  rejectButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});

