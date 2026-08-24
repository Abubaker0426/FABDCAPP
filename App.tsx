import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import * as WebBrowser from 'expo-web-browser';
import { AppProvider } from './src/context/AppContext';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

WebBrowser.maybeCompleteAuthSession();

const App = () => {
  return (
    <PaperProvider>
      <AuthProvider>
        <AppProvider>
          <AppNavigator />
        </AppProvider>
      </AuthProvider>
    </PaperProvider>
  );
};

export default App;





