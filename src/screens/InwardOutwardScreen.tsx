import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, ScrollView, Modal, Alert } from 'react-native';
import { Button, Surface, Text, TextInput } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomDataTable from '../components/CustomDataTable'; // Import the custom table component
import { fetchSageDetails } from '../api/apiService'; // Import the API service
import { useAppContext } from '../context/AppContext';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'InwardOutward'>;

const InwardOutwardScreen: React.FC<Props> = ({ navigation, route }) => {
  const { selectedLocation } = useAppContext();
  const { location, locationName } = route.params || {};
  const displayLocation = locationName || location || selectedLocation;
  const [dcNumber, setDcNumber] = useState<string>('');
  const [tableData, setTableData] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);

  const fetchDetailsForDcNumber = async (dc: string) => {
    try {
      const data = await fetchSageDetails(dc);
      setTableData(data as any[]); // Cast the data to any[]
      setIsModalVisible(true); // Show the modal
    } catch (error) {
      console.error('Error fetching sage details:', error);
      Alert.alert('Error', 'Failed to fetch details. Please check the DC number.');
    }
  };

  const handleSubmit = () => {
    if (dcNumber) {
      fetchDetailsForDcNumber(dcNumber);
    }
  };

  const handleScan = () => {
    navigation.navigate('Scanner', { returnScreen: 'InwardOutward' });
  };

  useEffect(() => {
    if (route.params?.scannedData) {
      const data = route.params.scannedData;
      setDcNumber(data);
      navigation.setParams({ scannedData: undefined } as any);
      fetchDetailsForDcNumber(data);
    }
  }, [route.params?.scannedData]);

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        {/* Card with enhanced elevation and padding */}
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
              onPress={handleSubmit}
              style={styles.submitButton}
              disabled={!dcNumber}
            >
              View DC
            </Button>
            <Button mode="contained" onPress={handleScan} style={styles.scanButton}>
              DC Scan
            </Button>
          </View>
        </Surface>

        {/* Modal for displaying table data */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Surface style={styles.modalContent}>
              <Text style={styles.modalTitle}>Details</Text>
              {/* Wrap CustomDataTable in a ScrollView for vertical scrolling */}
              <ScrollView style={styles.verticalScroll}>
                <CustomDataTable data={tableData} />
              </ScrollView>
              <Button
                mode="contained"
                onPress={() => setIsModalVisible(false)}
                style={styles.closeButton}
              >
                Close
              </Button>
            </Surface>
          </View>
        </Modal>

        {/* Title with improved typography */}
        <Text style={styles.title}>OR</Text>

        {/* Buttons for Inward and Outward */}
        <Surface style={styles.card}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Outward', { location, locationName })}
            style={[styles.button, styles.outwardButton]}
            labelStyle={styles.buttonLabel}
            contentStyle={styles.buttonContent}
          >
            Outward
          </Button>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Inward', { location, locationName })}
            style={[styles.button, styles.inwardButton]}
            labelStyle={styles.buttonLabel}
            contentStyle={styles.buttonContent}
          >
            Inward
          </Button>
        </Surface>
      </View>
    </ScrollView>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    paddingTop: height * 0.08,
  },
  card: {
    width: width * 0.85,
    padding: 20,
    borderRadius: 15,
    elevation: 4,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 20,
  },
  locationText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  submitButton: {
    flex: 1,
    marginRight: 10,
  },
  scanButton: {
    flex: 1,
    marginLeft: 10,
  },
  button: {
    marginVertical: 10,
    height: 56,
    justifyContent: 'center',
    borderRadius: 10,
  },
  buttonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  buttonContent: {
    height: 56,
  },
  inwardButton: {
    backgroundColor: '#4CAF50', // Green for Inward
    elevation: 3,
  },
  outwardButton: {
    backgroundColor: '#2196F3', // Blue for Outward
    elevation: 3,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    // width: width * 0.95,
    maxHeight: height * 0.8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'white',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#2196F3',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 20,
    textAlign: 'center',
  },
  verticalScroll: {
    maxHeight: height * 0.6, // Limit the height of the vertical scroll area
  },
});

export default InwardOutwardScreen;