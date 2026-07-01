import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal as RNModal } from 'react-native';
import { Button, TextInput, Text, Surface, IconButton } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { postDcNumber, fetchUserDetails } from '../api/apiService';
import CustomDataTable from '../components/DataTable';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Outward'>;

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

const OutwardScreen: React.FC<Props> = ({ route, navigation }) => {
  const { outwardTableData, setOutwardTableData, submittedDCNumbers, setSubmittedDCNumbers, selectedLocation } = useAppContext();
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
    navigation.navigate('Scanner', { returnScreen: 'Outward' });
  };

  const handlePopupSubmit = async (name: string, phoneNo: string, tokenNumber: string) => {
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

export default OutwardScreen;



// import React, { useState, useEffect } from 'react'
// import { View, StyleSheet, ScrollView, Alert } from 'react-native'
// import { Button, TextInput, Portal, Modal, Text, Surface } from 'react-native-paper'
// import { NativeStackNavigationProp } from '@react-navigation/native-stack'
// import { useAppContext } from '../context/AppContext'
// import { postDcNumber, fetchUserDetails } from '../api/apiService'
// import CustomDataTable from '../components/DataTable'
// import * as ScreenOrientation from 'expo-screen-orientation'

// type Props = {
//   navigation: NativeStackNavigationProp<any>
//   route: any
// }

// const OutwardScreen: React.FC<Props> = ({ route, navigation }) => {
//   const { location } = route.params
//   const [dcNumber, setDcNumber] = useState('')
//   const [showPopup, setShowPopup] = useState(false)
//   const [name, setName] = useState('')
//   const [phoneNo, setPhoneNo] = useState('')
//   const [tokenNumber, setTokenNumber] = useState('')
//   const { outwardTableData, setOutwardTableData, submittedDCNumbers, setSubmittedDCNumbers } = useAppContext()

//   useEffect(() => {
//     ScreenOrientation.unlockAsync()
//   }, [])

//   const handleScan = () => {
//     navigation.navigate('Scanner', {
//       onScanComplete: (data: string) => {
//         setDcNumber(data)
//         setShowPopup(true)
//       }
//     })
//   }

//   const handlePopupSubmit = async () => {
//     if (!dcNumber || !name || !phoneNo || !tokenNumber) {
//       Alert.alert('Error', 'Please fill all the fields.')
//       return
//     }

//     if (submittedDCNumbers.includes(dcNumber)) {
//       Alert.alert('Already Submitted', 'This DC number has already been submitted.')
//       setShowPopup(false)
//       return
//     }

//     try {
//       const body = {
//         outName: name,
//         outTokenNumber: tokenNumber,
//         outMobile: phoneNo,
//         outLocation: location
//       }
//       await postDcNumber(dcNumber, body)
//       const userDetails = await fetchUserDetails(dcNumber) as any[] // Cast to array
//       setOutwardTableData([...outwardTableData, ...userDetails])
//       setSubmittedDCNumbers([...submittedDCNumbers, dcNumber])

//       setShowPopup(false)
//       setName('')
//       setPhoneNo('')
//       setTokenNumber('')

//       Alert.alert('Success', 'DC number submitted successfully.')
//     } catch (error) {
//       console.error('Error:', error)
//       Alert.alert('Error', 'Failed to update data. Please check the DC number and try again.')
//     }
//   }

//   return (
//     <ScrollView contentContainerStyle={styles.scrollContainer}>
//       <Surface style={styles.card}>
//         <Text style={styles.locationText}>Location: {location}</Text>
//         <TextInput
//           label="Enter DC Number"
//           value={dcNumber}
//           onChangeText={setDcNumber}
//           style={styles.input}
//           mode="outlined"
//         />
//         <View style={styles.buttonContainer}>
//           <Button
//             mode="contained"
//             onPress={() => setShowPopup(true)}
//             style={styles.submitButton}
//             disabled={!dcNumber}
//           >
//             Submit
//           </Button>
//           <Button mode="contained" onPress={handleScan} style={styles.scanButton}>
//             Scan
//           </Button>
//         </View>
//       </Surface>

//       <CustomDataTable data={outwardTableData} />

//       <Portal>
//         <Modal visible={showPopup} onDismiss={() => setShowPopup(false)}>
//           <Surface style={styles.modalCard}>
//             <Text style={styles.modalTitle}>Enter Details</Text>
//             <View style={styles.modalInfoContainer}>
//               <Text style={styles.modalInfoText}>DC Number: {dcNumber}</Text>
//               <Text style={styles.modalInfoText}>Location: {location}</Text>
//             </View>
//             <TextInput
//               label="Name"
//               value={name}
//               onChangeText={setName}
//               style={styles.modalInput}
//               mode="outlined"
//             />
//             <TextInput
//               label="Phone Number"
//               value={phoneNo}
//               onChangeText={setPhoneNo}
//               keyboardType="phone-pad"
//               style={styles.modalInput}
//               mode="outlined"
//             />
//             <TextInput
//               label="Token Number"
//               value={tokenNumber}
//               onChangeText={setTokenNumber}
//               keyboardType="phone-pad"
//               style={styles.modalInput}
//               mode="outlined"
//             />
//             <Button mode="contained" onPress={handlePopupSubmit} style={styles.modalSubmitButton}>
//               Submit
//             </Button>
//           </Surface>
//         </Modal>
//       </Portal>
//     </ScrollView>
//   )
// }

// const styles = StyleSheet.create({
//   scrollContainer: {
//     flexGrow: 1,
//     padding: 16
//   },
//   container: {
//     flex: 1,
//     padding: 16
//   },
//   card: {
//     padding: 20,
//     borderRadius: 12,
//     elevation: 4
//   },
//   locationText: {
//     fontSize: 18,
//     fontWeight: '600',
//     marginBottom: 20
//   },
//   input: {
//     marginBottom: 16
//   },
//   buttonContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     gap: 12
//   },
//   submitButton: {
//     flex: 1,
//     backgroundColor: '#1976D2'
//   },
//   scanButton: {
//     flex: 1,
//     backgroundColor: '#FF9800'
//   },
//   modalCard: {
//     padding: 24,
//     borderRadius: 12,
//     elevation: 4
//   },
//   modalTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     marginBottom: 20
//   },
//   modalInfoContainer: {
//     backgroundColor: '#F0F7FF',
//     padding: 16,
//     borderRadius: 8,
//     marginBottom: 20
//   },
//   modalInfoText: {
//     fontSize: 16,
//     color: '#333333',
//     marginBottom: 8
//   },
//   modalInput: {
//     marginBottom: 16
//   },
//   modalSubmitButton: {
//     backgroundColor: '#1976D2'
//   }
// })

// export default OutwardScreen