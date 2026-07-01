import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Surface, Text } from 'react-native-paper';
import CustomDataTable from '../components/CustomDataTable'; // Import the custom table component

type Props = {
  navigation: any;
  route: {
    params: {
      tableData: any[];
      location: string;
    };
  };
};

const DetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tableData, location } = route.params;

  return (
    <View style={styles.container}>
      <Surface style={styles.card}>
        <Text style={styles.locationText}>Location: {location}</Text>
        <CustomDataTable data={tableData} />
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          Back
        </Button>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    padding: 20,
    borderRadius: 15,
    elevation: 4,
    backgroundColor: 'white',
  },
  locationText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    backgroundColor: '#2196F3',
  },
});

export default DetailsScreen;