import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';

WebBrowser.maybeCompleteAuthSession();

// Auth0 configuration
const AUTH0_DOMAIN = 'dev-q9u-izlr.auth0.com';
const AUTH0_CLIENT_ID = '5HZpFENAhrVlhdHrLWAqEE4SLr0jC7s0';
const AUTH0_AUDIENCE = 'https://api.fabtrakr.com';
const AUTH0_SCOPE =
  'openid profile email offline_access read:current_user update:current_user_metadata';

class WebAuth0Service {
  private static instance: WebAuth0Service | null = null;
  private redirectUri: string;

  static getInstance(): WebAuth0Service {
    if (!this.instance) {
      this.instance = new WebAuth0Service();
    }
    return this.instance;
  }

  constructor() {
    this.redirectUri = __DEV__
      ? 'exp://192.168.5.54:8081/--/android/com.fabdc/callback'
      : 'xyza://dev-q9u-izlr.auth0.com/android/com.fabdc/callback';
    console.log('Auth0 redirect URI:', this.redirectUri);
  }

  async login(): Promise<{ access_token: string; token_type: string }> {
    try {
      console.log('Starting Auth0 WebView login...');
      console.log('Expected redirect URI:', this.redirectUri);

      // Build Auth0 URL for implicit flow
      const authUrl =
        `https://${AUTH0_DOMAIN}/authorize?` +
        `client_id=${AUTH0_CLIENT_ID}&` +
        `response_type=token&` +
        `scope=${encodeURIComponent(AUTH0_SCOPE)}&` +
        `audience=${encodeURIComponent(AUTH0_AUDIENCE)}&` +
        `redirect_uri=${encodeURIComponent(this.redirectUri)}`;

      console.log('Opening Auth0 WebView URL:', authUrl);

      const result = await WebBrowser.openAuthSessionAsync(authUrl, this.redirectUri);

      console.log('WebBrowser result:', result);

      if (result.type === 'success' && result.url) {
        console.log('Callback URL received:', result.url);

        // Extract access token from URL fragment (implicit flow)
        const match = result.url.match(/access_token=([^&]+)/);
        const token = match?.[1];

        if (token) {
          console.log('Access token received');
          const credentials = {
            access_token: token,
            token_type: 'Bearer',
          };
          await this.saveCredentials(credentials);
          return credentials;
        } else {
          throw new Error('No access token found in callback URL');
        }
      } else {
        throw new Error(`Login was cancelled or failed: ${result.type}`);
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async getUserProfile(accessToken: string): Promise<any> {
    try {
      const response = await fetch(`https://${AUTH0_DOMAIN}/userinfo`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get user info: ${response.status}`);
      }

      const userInfo = await response.json();
      return userInfo;
    } catch (error) {
      console.error('Failed to get user profile:', error);
      throw error;
    }
  }

  async saveCredentials(tokens: { access_token: string; token_type: string }): Promise<void> {
    try {
      await AsyncStorage.setItem('auth0_credentials', JSON.stringify(tokens));
    } catch (error) {
      console.error('Failed to save credentials:', error);
    }
  }

  async getStoredCredentials(): Promise<{ access_token: string; token_type: string } | null> {
    try {
      const stored = await AsyncStorage.getItem('auth0_credentials');
      if (stored) {
        const credentials = JSON.parse(stored);
        if (credentials.access_token) {
          return credentials;
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to get stored credentials:', error);
      return null;
    }
  }

  async clearStoredCredentials(): Promise<void> {
    try {
      await AsyncStorage.removeItem('auth0_credentials');
    } catch (error) {
      console.error('Failed to clear credentials:', error);
    }
  }

  async logout(): Promise<void> {
    try {
      await this.clearStoredCredentials();
      const logoutUrl =
        `https://${AUTH0_DOMAIN}/v2/logout?` +
        `client_id=${AUTH0_CLIENT_ID}&` +
        `returnTo=${encodeURIComponent(this.redirectUri)}`;
      console.log('Opening logout URL:', logoutUrl);
      await WebBrowser.openBrowserAsync(logoutUrl);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }
}

export default WebAuth0Service.getInstance();
