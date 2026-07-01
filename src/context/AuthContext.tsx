import React, { createContext, useContext, useState, useEffect } from 'react';
import webAuth0Service from '../services/webAuth0Service';
import authService from '../config/authConfig';

interface AuthUser {
  name?: string;
  email?: string;
  username: string;
  [key: string]: any;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
  clearCredentials: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const credentials = await webAuth0Service.getStoredCredentials();
      if (credentials && credentials.access_token) {
        console.log('Found stored credentials, restoring session...');
        setAccessToken(credentials.access_token);
        authService.setUserToken(credentials.access_token);
        await getUserProfile(credentials.access_token);
      } else {
        console.log('No stored credentials found');
      }
    } catch (error) {
      console.log('No valid credentials found:', error);
      await webAuth0Service.clearStoredCredentials();
    } finally {
      setIsLoading(false);
    }
  };

  const getUserProfile = async (token: string) => {
    try {
      const userInfo = await webAuth0Service.getUserProfile(token);
      const username = userInfo.name ? userInfo.name.split('@')[0] : 'unknown_user';
      setUser({ ...userInfo, username });
    } catch (error) {
      console.error('Error getting user profile:', error);
    }
  };

  const login = async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      const credentials = await webAuth0Service.login();
      setAccessToken(credentials.access_token);
      authService.setUserToken(credentials.access_token);
      await getUserProfile(credentials.access_token);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await webAuth0Service.logout();
      authService.setUserToken(null);
      setUser(null);
      setAccessToken(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const clearCredentials = async () => {
    try {
      await webAuth0Service.clearStoredCredentials();
      authService.setUserToken(null);
      setUser(null);
      setAccessToken(null);
      console.log('Credentials cleared successfully');
    } catch (error) {
      console.error('Error clearing credentials:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    accessToken,
    login,
    logout,
    clearCredentials,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
