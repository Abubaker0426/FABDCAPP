import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, Alert, View } from 'react-native';
import { Button, TextInput, Text, Surface, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { putDcNumber, fetchUserDetails } from '../api/apiService';
import CustomDataTable from '../components/DataTable';
import DetailsPopup from '../components/DetailsPopup';
import { useAuth } from '../context/AuthContext';
import { getDeviceId } from '../services/deviceService';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Inward'>;

const InwardScreen: React.FC<Props> = ({ route, navigation }) => {
  const { inwardTableData, setInwardTableData, selectedLocation } = useAppContext();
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
    navigation.navigate('Scanner', { returnScreen: 'Inward' });
  };

  const handlePopupSubmit = async (name: string, phoneNo: string, tokenNumber: string, email: string, submittedDeviceId: string) => {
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
        inDeviceId: submittedDeviceId,
        inEmail: email,
      };

      await putDcNumber(
        dcNumber,
        body,
        displayLocation,
        name,
        phoneNo,
        tokenNumber,
        submittedDeviceId,
        email
      );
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

export default InwardScreen;