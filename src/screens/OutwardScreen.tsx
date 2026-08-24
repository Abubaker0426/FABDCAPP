import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, TextInput, Text, Surface, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { postDcNumber, fetchUserDetails } from '../api/apiService';
import CustomDataTable from '../components/DataTable';
import DetailsPopup from '../components/DetailsPopup';
import { useAuth } from '../context/AuthContext';
import { getDeviceId } from '../services/deviceService';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Outward'>;

const OutwardScreen: React.FC<Props> = ({ route, navigation }) => {
  const { outwardTableData, setOutwardTableData, submittedDCNumbers, setSubmittedDCNumbers, selectedLocation } = useAppContext();
  const { user } = useAuth();
  const { location, locationName } = route.params || {};
  const displayLocation = locationName || location || selectedLocation;
  const [dcNumber, setDcNumber] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    getDeviceId().then(setDeviceId).catch(error => {
      console.error('Failed to get device ID:', error);
    });
  }, []);

  useEffect(() => {
    ScreenOrientation.unlockAsync();
    navigation.setOptions({
      headerLeft: () => (
        <IconButton
          icon="arrow-left"
          iconColor="#fff"
          size={24}
          onPress={() => navigation.navigate('InwardOutward', { location: displayLocation })}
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
    navigation.navigate('Scanner', { returnScreen: 'Outward' });
  };

  const handlePopupSubmit = async (name: string, phoneNo: string, tokenNumber: string, email: string, submittedDeviceId: string) => {
    if (!dcNumber || !name || !phoneNo || !tokenNumber || !displayLocation) {
      Alert.alert('Error', 'Please fill all the fields and ensure Location is selected.');
      return;
    }

    if (submittedDCNumbers.includes(dcNumber)) {
      Alert.alert('Already Submitted', 'This DC number has already been submitted.');
      setShowPopup(false);
      return;
    }

    try {
      const body = {
        outName: name,
        outTokenNumber: tokenNumber,
        outMobile: phoneNo,
        outLocation: displayLocation,
        outDeviceId: submittedDeviceId,
        outEmail: email,
      };
      await postDcNumber(dcNumber, body);
      const userDetails = await fetchUserDetails(dcNumber) as any[]
      setOutwardTableData([...outwardTableData, ...userDetails]);
      setSubmittedDCNumbers([...submittedDCNumbers, dcNumber]);

      setShowPopup(false);

      Alert.alert('Success', 'DC number submitted successfully.');
    } catch (error: any) {
      console.error('Error:', error.response?.data || error.message);
      if (error.response && error.response.status === 400) {
        Alert.alert('Already Submitted', 'This DC already submitted');
      } else {
        Alert.alert('Error', 'Failed to update data. Please check the DC number and try again.');
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Surface style={styles.card}>
        <Text style={styles.locationText}>Location: {displayLocation}</Text>
        <TextInput
          label="Enter DC Number"
          value={dcNumber}
          onChangeText={setDcNumber}
          style={styles.input}
          mode="outlined"
        />
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={() => setShowPopup(true)}
            style={styles.submitButton}
            disabled={!dcNumber}
          >
            Submit
          </Button>
          <Button mode="contained" onPress={handleScan} style={styles.scanButton}>
            Scan
          </Button>
        </View>
      </Surface>

      <CustomDataTable data={outwardTableData} />

      <DetailsPopup 
        visible={showPopup} 
        onDismiss={() => setShowPopup(false)} 
        onSubmit={handlePopupSubmit} 
        dcNumber={dcNumber} 
        displayLocation={displayLocation} 
        email={user?.email || ''}
        deviceId={deviceId}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
  },
  container: {
    flex: 1,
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
});

export default OutwardScreen;

