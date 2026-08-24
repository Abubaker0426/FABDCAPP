import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Modal as RNModal, } from 'react-native';
import { Button, TextInput, Text, Surface, IconButton, } from 'react-native-paper';
import { DetailsPopupProps } from '../types/types'


const DetailsPopup: React.FC<DetailsPopupProps> = ({ visible, onDismiss, onSubmit, dcNumber, displayLocation, email, deviceId, }) => {

  const [name, setName] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [tokenNumber, setTokenNumber] = useState('');

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [tokenError, setTokenError] = useState('');

  useEffect(() => {
    if (visible) {
      setName('');
      setPhoneNo('');
      setTokenNumber('');

      setNameError('');
      setPhoneError('');
      setTokenError('');
    }
  }, [visible]);

  // Name - alphabets and spaces only
  const handleNameChange = (text: string) => {
    const cleanedText = text.replace(/[^A-Za-z ]/g, '');

    setName(cleanedText);

    if (cleanedText.trim().length === 0) {
      setNameError('Name is required');
    } else {
      setNameError('');
    }
  };

  // Phone - numbers only, maximum 10 digits
  const handlePhoneChange = (text: string) => {
    const cleanedText = text.replace(/\D/g, '').slice(0, 10);

    setPhoneNo(cleanedText);

    if (cleanedText.length === 0) {
      setPhoneError('Phone number is required');
    } else if (cleanedText.length !== 10) {
      setPhoneError('Phone number must be 10 digits');
    } else {
      setPhoneError('');
    }
  };

  // Token - numbers only, between 5-10 digits
  const handleTokenChange = (text: string) => {
    const cleanedText = text.replace(/\D/g, '').slice(0, 10); // Max 10 digits

    setTokenNumber(cleanedText);

    if (cleanedText.length === 0) {
      setTokenError('Token number is required');
    } else if (cleanedText.length < 5) {
      setTokenError('Token number must be at least 5 digits');
    } else if (cleanedText.length > 10) {
      setTokenError('Token number must be at most 10 digits');
    } else {
      setTokenError('');
    }
  };


  const handleSubmit = () => {
    let isValid = true;

    // Name validation
    if (!name.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else if (!/^[A-Za-z ]+$/.test(name.trim())) {
      setNameError('Name can contain alphabets only');
      isValid = false;
    }

    // Phone validation
    if (!/^\d{10}$/.test(phoneNo)) {
      setPhoneError('Phone number must be 10 digits');
      isValid = false;
    }

    // Token validation
    if (!/^\d{5,10}$/.test(tokenNumber)) {
      setTokenError('Token number must be between 5 and 10 digits');
      isValid = false;
    }

    // Location validation
    if (!dcNumber || !displayLocation) {
      return;
    }

    if (!isValid) {
      return;
    }

    onSubmit(name.trim(), phoneNo, tokenNumber, email, deviceId);
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.modalOverlay}>
        <Surface style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Enter Details</Text>

            <IconButton
              icon="close"
              size={24}
              onPress={onDismiss}
              style={styles.closeIcon}
            />
          </View>

          <ScrollView contentContainerStyle={styles.modalScrollContainer}>
            <TextInput
              label="DC Number"
              value={dcNumber}
              editable={false}
              style={styles.modalInput}
              mode="outlined"
              disabled
            />

            <TextInput
              label="Location"
              value={displayLocation}
              editable={false}
              style={styles.modalInput}
              mode="outlined"
              disabled
            />

            <TextInput
              label="Name"
              value={name}
              onChangeText={handleNameChange}
              style={styles.modalInput}
              mode="outlined"
              error={!!nameError}
              autoCapitalize="words"
            />

            {!!nameError && (
              <Text style={styles.errorText}>{nameError}</Text>
            )}

            <TextInput
              label="Phone Number"
              value={phoneNo}
              onChangeText={handlePhoneChange}
              keyboardType="number-pad"
              maxLength={10}
              style={styles.modalInput}
              mode="outlined"
              error={!!phoneError}
            />

            {!!phoneError && (
              <Text style={styles.errorText}>{phoneError}</Text>
            )}

            <TextInput
              label="Token Number"
              value={tokenNumber}
              onChangeText={handleTokenChange}
              keyboardType="number-pad"
              maxLength={10}
              style={styles.modalInput}
              mode="outlined"
              error={!!tokenError}
            />

            {!!tokenError && (
              <Text style={styles.errorText}>{tokenError}</Text>
            )}

            <Button
              mode="contained"
              onPress={handleSubmit}
              style={styles.modalSubmitButton}
            >
              Submit
            </Button>
          </ScrollView>
        </Surface>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },

  modalCard: {
    padding: 24,
    borderRadius: 12,
    elevation: 4,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },

  closeIcon: {
    margin: 0,
  },

  modalScrollContainer: {
    flexGrow: 1,
  },

  modalInput: {
    marginBottom: 6,
  },

  errorText: {
    color: '#D32F2F',
    fontSize: 13,
    marginBottom: 10,
    marginLeft: 4,
  },

  modalSubmitButton: {
    backgroundColor: '#1976D2',
    marginTop: 8,
  },
});

export default DetailsPopup;