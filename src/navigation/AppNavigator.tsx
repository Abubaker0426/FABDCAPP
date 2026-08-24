import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useAuth } from '../context/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import InwardOutwardScreen from '../screens/InwardOutwardScreen';
import InwardScreen from '../screens/InwardScreen';
import OutwardScreen from '../screens/OutwardScreen';
import ScannerScreen from '../screens/ScannerScreen';
import { RootStackParamList } from '../types/navigation';

export type { RootStackParamList };

const Stack = createNativeStackNavigator<RootStackParamList>();

const LoadingIndicator = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#104087" />
    <Text style={styles.loadingText}>Authenticating...</Text>
  </View>
);

// Deep link config — required so NavigationContainer can catch the xyza:// callback
// even before the user is authenticated (production APK requirement)
const linking = {
  prefixes: ['xyza://'],
  config: {
    screens: {
      Home: '',
    },
  },
};

const AppNavigator = () => {
  const { isAuthenticated, isLoading, login } = useAuth();
  const loginAttempted = useRef(false);

  useEffect(() => {
    ScreenOrientation.unlockAsync();
  }, []);

  useEffect(() => {
    // Once the auth state check is done and user is not authenticated,
    // automatically open the Auth0 WebView — no login button needed.
    if (!isLoading && !isAuthenticated && !loginAttempted.current) {
      loginAttempted.current = true;
      login().catch((error) => {
        console.error('Auto-login failed:', error);
        // Reset so the user can retry by restarting the app
        loginAttempted.current = false;
      });
    }
  }, [isLoading, isAuthenticated]);

  const showLoading = isLoading || (!isAuthenticated && loginAttempted.current) || !isAuthenticated;

  // NavigationContainer MUST always be mounted in production so the xyza:// deep link
  // callback from Auth0 is intercepted correctly — even during the login flow.
  return (
    <NavigationContainer linking={linking} fallback={<LoadingIndicator />}>
      {showLoading ? (
        <LoadingIndicator />
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#043887' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center',
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="InwardOutward" component={InwardOutwardScreen} />
          <Stack.Screen name="Inward" component={InwardScreen} />
          <Stack.Screen name="Outward" component={OutwardScreen} />
          <Stack.Screen
            name="Scanner"
            component={ScannerScreen}
            options={{ title: 'Scan Code' }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#104087',
  },
});

export default AppNavigator;

// ----------------------------------------------------------



// import React, { useEffect } from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { View, StyleSheet } from 'react-native';
// import * as ScreenOrientation from 'expo-screen-orientation';
// import HomeScreen from '../screens/HomeScreen';
// import InwardOutwardScreen from '../screens/InwardOutwardScreen';
// import InwardScreen from '../screens/InwardScreen';
// import OutwardScreen from '../screens/OutwardScreen';
// import ScannerScreen from '../screens/ScannerScreen';
// import { RootStackParamList } from '../types/navigation';

// export type { RootStackParamList };

// const Stack = createNativeStackNavigator<RootStackParamList>();

// // Deep link config (kept for future use)
// const linking = {
//   prefixes: ['xyza://'],
//   config: {
//     screens: {
//       Home: '',
//     },
//   },
// };

// const AppNavigator = () => {
//   useEffect(() => {
//     ScreenOrientation.unlockAsync();
//   }, []);

//   // No authentication - directly show the app
//   return (
//     <NavigationContainer linking={linking}>
//       <Stack.Navigator
//         screenOptions={{
//           headerStyle: { backgroundColor: '#043887' },
//           headerTintColor: '#fff',
//           headerTitleAlign: 'center',
//         }}
//       >
//         <Stack.Screen name="Home" component={HomeScreen} />
//         <Stack.Screen name="InwardOutward" component={InwardOutwardScreen} />
//         <Stack.Screen name="Inward" component={InwardScreen} />
//         <Stack.Screen name="Outward" component={OutwardScreen} />
//         <Stack.Screen
//           name="Scanner"
//           component={ScannerScreen}
//           options={{ title: 'Scan Code' }}
//         />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// };

// const styles = StyleSheet.create({
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f5f5f5',
//   },
//   loadingText: {
//     marginTop: 12,
//     fontSize: 16,
//     color: '#104087',
//   },
// });

// export default AppNavigator;