import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, Alert, Dimensions, View, Modal as RNModal } from 'react-native';
import { Button, TextInput, Text, Surface, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { putDcNumber, fetchUserDetails } from '../api/apiService';
import CustomDataTable from '../components/DataTable';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Inward'>;

const DetailsPopup = ({ visible, onDismiss, onSubmit, dcNumber, displayLocation }: any) => {
  const [name, setName] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [tokenNumber, setTokenNumber] = useState('');

  useEffect(() => {
    if (visible) {
      setName('');
      setPhoneNo('');
      setTokenNumber('');
    }
  }, [visible]);

  const handleSubmit = () => {
    onSubmit(name, phoneNo, tokenNumber);
  };

  return (
    <RNModal visible={visible} transparent={true} animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.modalOverlay}>
        <Surface style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Enter Details</Text>
            <IconButton icon="close" size={24} onPress={onDismiss} style={styles.closeIcon} />
          </View>
          <ScrollView contentContainerStyle={styles.modalScrollContainer}>
            <TextInput label="DC Number" value={dcNumber} editable={false} style={styles.modalInput} mode="outlined" disabled />
            <TextInput label="Location" value={displayLocation} editable={false} style={styles.modalInput} mode="outlined" disabled />
            <TextInput label="Name" value={name} onChangeText={setName} style={styles.modalInput} mode="outlined" />
            <TextInput label="Phone Number" value={phoneNo} onChangeText={setPhoneNo} keyboardType="phone-pad" style={styles.modalInput} mode="outlined" />
            <TextInput label="Token Number" value={tokenNumber} onChangeText={setTokenNumber} keyboardType="phone-pad" style={styles.modalInput} mode="outlined" />
            <Button mode="contained" onPress={handleSubmit} style={styles.modalSubmitButton}>
              Submit
            </Button>
          </ScrollView>
        </Surface>
      </View>
    </RNModal>
  );
};

const InwardScreen: React.FC<Props> = ({ route, navigation }) => {
  const { inwardTableData, setInwardTableData, selectedLocation } = useAppContext();
  const { location, locationName } = route.params || {};
  const displayLocation = locationName || location || selectedLocation;
  const [dcNumber, setDcNumber] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    ScreenOrientation.unlockAsync();
    navigation.setOptions({
      headerLeft: () => (
        <IconButton
          icon="arrow-left"
          iconColor="#fff"
          size={24}
          onPress={() => navigation.navigate('InwardOutward')}
        />
      ),
    });
  }, [navigation]);

  useEffect(() => {
    if (route.params?.scannedData) {
      setDcNumber(route.params.scannedData);
      setShowPopup(true);
      navigation.setParams({ scannedData: undefined });
    }
  }, [route.params?.scannedData]);

  const handleScan = () => {
    navigation.navigate('Scanner', { returnScreen: 'Inward' });
  };

  const handlePopupSubmit = async (name: string, phoneNo: string, tokenNumber: string) => {
    if (!dcNumber || !name || !phoneNo || !tokenNumber || !displayLocation) {
      Alert.alert('Error', 'Please fill all the fields and ensure Location is selected.');
      return;
    }

    try {
      const body = {
        dcNumber,
        inMobile: phoneNo,
        inLocation: displayLocation,
        inTokenNumber: tokenNumber,
        inName: name,
      };

      await putDcNumber(dcNumber, body, displayLocation, name, phoneNo, tokenNumber);
      const userDetails = await fetchUserDetails(dcNumber) as any[];

      const isDcNumberExists = inwardTableData.some((item: any) => item.dcNumber === dcNumber);

      if (isDcNumberExists) {
        Alert.alert('Info', 'This DC number has already been updated.');
      } else {
        setInwardTableData([...inwardTableData, ...userDetails]);
        Alert.alert('Success', 'Data updated successfully.');
      }

      setShowPopup(false);
    } catch (error: any) {
      console.error('InwardScreen Error:', error.response?.data || error.message);
      if (error.response && (error.response.status === 400 || error.response.status === 500)) {
        Alert.alert('Inward Not Possible', 'Inward cannot be processed because the outward transaction for this DC is pending.');
      } else {
        const backendMsg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : null);
        Alert.alert('Error', backendMsg || 'Failed to update data. Please check the DC number and try again.');
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Surface style={styles.card}>
        <Text style={styles.locationText}>Location: {displayLocation}</Text>
        <TextInput label="Enter DC Number" value={dcNumber} onChangeText={setDcNumber} style={styles.input} mode="outlined" />
        <View style={styles.buttonContainer}>
          <Button mode="contained" onPress={() => setShowPopup(true)} style={styles.submitButton} disabled={!dcNumber}  > Submit  </Button>
          <Button mode="contained" onPress={handleScan} style={styles.scanButton}>     Scan        </Button>
        </View>
      </Surface>

      <CustomDataTable data={inwardTableData} />

      <DetailsPopup 
        visible={showPopup} 
        onDismiss={() => setShowPopup(false)} 
        onSubmit={handlePopupSubmit} 
        dcNumber={dcNumber} 
        displayLocation={displayLocation} 
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
  },
  card: {
    padding: 20,
    borderRadius: 12,
    elevation: 4,
  },
  locationText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  input: {
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#1976D2',
  },
  scanButton: {
    flex: 1,
    backgroundColor: '#FF9800',
  },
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
    maxHeight: Dimensions.get('window').height * 0.8, // Limit modal height
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalScrollContainer: {
    flexGrow: 1,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  closeIcon: {
    margin: 0,
  },
  modalInfoContainer: {
    backgroundColor: '#F0F7FF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  modalInfoText: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 8,
  },
  modalInput: {
    marginBottom: 16,
  },
  modalSubmitButton: {
    backgroundColor: '#1976D2',
  },
});

export default InwardScreen;