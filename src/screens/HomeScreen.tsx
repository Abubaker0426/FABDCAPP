// import React, { useEffect, useState } from 'react';
// import { View, StyleSheet, Image, Dimensions, ScrollView, ActivityIndicator } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import { Button, Surface } from 'react-native-paper';
// import { useAppContext } from '../context/AppContext';
// import { fetchLocations } from '../api/apiService';
// import * as ScreenOrientation from 'expo-screen-orientation';

// const { width } = Dimensions.get('window');

// const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
//   const [selectedLocation, setSelectedLocation] = useState<string>('');
//   const { locations, setLocations } = useAppContext();
//   const [loading, setLoading] = useState<boolean>(true);
//   const [orientation, setOrientation] = useState<ScreenOrientation.Orientation>();

//   useEffect(() => {
//     const loadLocations = async () => {
//       try {
//         const fetchedLocations = await fetchLocations();
//         setLocations(fetchedLocations);
//       } catch (error) {
//         console.error('Error fetching locations:', error);
//       } finally {
//         setLoading(false);
//       }
//     };
//     loadLocations();

//     // Listen for orientation changes
//     const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
//       setOrientation(event.orientationInfo.orientation);
//     });

//     return () => {
//       ScreenOrientation.removeOrientationChangeListener(subscription);
//     };
//   }, []);

//   const handleNext = () => {
//     if (selectedLocation) {
//       navigation.navigate('InwardOutward', { location: selectedLocation });
//     }
//   };

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#1976D2" />
//       </View>
//     );
//   }

//   return (
//     <ScrollView contentContainerStyle={styles.scrollContainer}>
//       <View style={styles.container}>
//         <View style={styles.logoContainer}>
//           <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
//         </View>
//         <Surface style={styles.card}>
//           <View style={styles.pickerContainer}>
//             <Picker
//               selectedValue={selectedLocation}
//               style={styles.picker}
//               onValueChange={(itemValue) => setSelectedLocation(itemValue)}
//             >
//               <Picker.Item label="Select Location" value="" />
//               {locations.map((location: string, index: number) => (
//                 <Picker.Item key={index} label={location} value={location} />
//               ))}
//             </Picker>
//           </View>
//           <Button mode="contained" onPress={handleNext} disabled={!selectedLocation} style={styles.button}>
//             Next
//           </Button>
//         </Surface>
//       </View>
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   scrollContainer: {
//     flexGrow: 1,
//     justifyContent: 'center',
//   },
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//     padding: 20,
//     justifyContent: 'center',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   logoContainer: {
//     marginBottom: 30,
//     alignItems: 'center',
//     height: 100,
//   },
//   logo: {
//     width: width * 0.6,
//     height: '100%',
//     padding: 10,
//   },
//   card: {
//     backgroundColor: 'white',
//     borderRadius: 16,
//     padding: 24,
//     elevation: 4,
//   },
//   pickerContainer: {
//     backgroundColor: '#f8f9fa',
//     borderRadius: 12,
//     overflow: 'hidden',
//     marginBottom: 24,
//     borderWidth: 1,
//     borderColor: '#e9ecef',
//   },
//   picker: {
//     height: 56,
//     backgroundColor: 'transparent',
//   },
//   button: {
//     height: 56,
//     justifyContent: 'center',
//     borderRadius: 12,
//     backgroundColor: '#007AFF',
//   },
// });

// export default HomeScreen;




import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Image, Dimensions, ScrollView, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Button, Surface } from 'react-native-paper';
import { useAppContext } from '../context/AppContext';
import { fetchLocations } from '../api/apiService';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Location } from '../types/types';

const { width } = Dimensions.get('window');



const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { locations, setLocations, selectedLocation, setSelectedLocation } = useAppContext();
  const [loading, setLoading] = useState<boolean>(true);
  const [orientation, setOrientation] = useState<ScreenOrientation.Orientation>();

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const fetchedLocations: Location[] = await fetchLocations();
        setLocations(fetchedLocations);
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setLoading(false);
      }
    };
    loadLocations();

    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      setOrientation(event.orientationInfo.orientation);
    });

    return () => {
      ScreenOrientation.removeOrientationChangeListener(subscription);
    };
  }, []);

  const handleNext = () => {
    if (selectedLocation) {
      navigation.navigate('InwardOutward', { location: selectedLocation });
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976D2" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Image source={require('../../assets/splash-icon.png')} style={styles.logo} resizeMode="contain" />
        </View>
        <Surface style={styles.card}>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedLocation}
              style={styles.picker}
              onValueChange={(itemValue) => setSelectedLocation(itemValue)}
            >
              <Picker.Item label="Select Location" value="" />
              {locations.map((location: any, index: number) => (
                <Picker.Item
                  key={index}
                  label={typeof location === 'string' ? location : location?.locationName || 'Unknown'}
                  value={typeof location === 'string' ? location : location?.location || ''}
                />
              ))}
            </Picker>
          </View>
          <Button
            mode="contained"
            onPress={handleNext}
            disabled={!selectedLocation}
            style={styles.button}
          >
            Next
          </Button>
        </Surface>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 30,
    alignItems: 'center',
    height: 100,
  },
  logo: {
    width: width * 0.6,
    height: '100%',
    padding: 10,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    elevation: 4,
  },
  pickerContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  picker: {
    height: 56,
    backgroundColor: 'transparent',
  },
  button: {
    height: 56,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#007AFF',
  },
});

export default HomeScreen;