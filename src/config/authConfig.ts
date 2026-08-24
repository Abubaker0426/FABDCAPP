
import axios from 'axios';
import { Alert, Platform } from 'react-native';

interface TokenResponse {
    access_token: string;
    expires_in: number;
}


export const AUTH_CONFIG = {
    baseURL: 'https://api.fabtrakr.com',
    // baseURL: 'http://192.168.5.54:8001',
    

    auth: {
        clientId: 'j4jY7eXPLnSi6Ndt2sAGNUiUy0X4vocE',
        clientSecret: 'UOL5-fDLRjhpUICId3Jefvc-EVB0YhRe_azDuGwLnRjnCO4D_oH5MuahRBqMjn_W',
        audience: 'https://api.fabtrakr.com',
        // audience: 'http://localhost:8001',
        tokenEndpoint: 'https://dev-q9u-izlr.auth0.com/oauth/token'
    }

};

class AuthService {
    private static instance = new AuthService();
    private token: string | null = null;
    private tokenExpiry: Date | null = null;
    private tokenRequest: Promise<string> | null = null;
    /** Holds a user-supplied JWT (e.g. from Auth0 implicit flow) */
    private userToken: string | null = null;

    private constructor() { }

    static getInstance() {
        return this.instance;
    }

    /** Set/clear the user token obtained from Auth0 WebView login */
    setUserToken(token: string | null) {
        this.userToken = token;
        // Override the machine token so API calls use the user token
        if (token) {
            this.token = token;
            this.tokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        } else {
            this.token = null;
            this.tokenExpiry = null;
        }
    }

    private async getNewToken(): Promise<string> {
        try {
            const { data } = await axios.post<TokenResponse>(AUTH_CONFIG.auth.tokenEndpoint, {
                client_id: AUTH_CONFIG.auth.clientId,
                client_secret: AUTH_CONFIG.auth.clientSecret,
                audience: AUTH_CONFIG.auth.audience,
                grant_type: 'client_credentials'
            });

            if (!data.access_token) {
                throw new Error('No access token received');
            }

            this.token = data.access_token;
            this.tokenExpiry = new Date(Date.now() + (data.expires_in - 300) * 1000);
            return data.access_token;
        } catch (error) {
            console.error('Token fetch failed:', error);
            throw new Error('Authentication failed');
        }
    }

    async getToken(): Promise<string> {
        if (this.tokenRequest) {
            return this.tokenRequest;
        }

        if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
            return this.token;
        }

        this.tokenRequest = this.getNewToken();
        try {
            const token = await this.tokenRequest;
            return token;
        } finally {
            this.tokenRequest = null;
        }
    }

    getAuthHeaders = async () => {
        const token = await this.getToken();
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'Version': '8.0'
        };
    };

    async request<T>(method: string, endpoint: string, body?: object): Promise<T> {
        const makeRequest = async (token: string) => {
            const isLocationValidationRequest = endpoint === '/service/validate/locations';
            const requestConfig = {
                method,
                url: `${AUTH_CONFIG.baseURL}${endpoint}`,
                data: method.toUpperCase() === 'GET' ? undefined : body,
                params: method.toUpperCase() === 'GET' ? body : undefined,
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache',
                    Version: '8.0'
                }
            };

            if (isLocationValidationRequest) {
                console.log('[LocationDiagnostics] Axios request:', {
                    method: requestConfig.method,
                    url: axios.getUri(requestConfig),
                    params: requestConfig.params,
                });
            }

            const response = await axios(requestConfig);

            if (isLocationValidationRequest) {
                console.log('[LocationDiagnostics] Axios response:', {
                    status: response.status,
                    data: response.data,
                });
            }

            return response.data as T;
        };

        try {
            const token = await this.getToken();
            const data = await makeRequest(token);
            return data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                // On 401, clear token and retry once
                this.token = null;
                this.tokenExpiry = null;
                try {
                    const newToken = await this.getToken();
                    const data = await makeRequest(newToken);
                    return data;
                } catch (retryError) {
                    Alert.alert('Error', `Authentication failed\n${(retryError as Error).message}`);
                    throw retryError;
                }
            }
            if (endpoint === '/service/validate/locations' && axios.isAxiosError(error)) {
                console.error('[LocationDiagnostics] Axios error:', {
                    status: error.response?.status,
                    data: error.response?.data,
                    url: error.config ? axios.getUri(error.config) : undefined,
                    method: error.config?.method,
                    params: error.config?.params,
                });
            }
            Alert.alert('Error', `Request failed\n${(error as Error).message}`);
            throw error;
        }
    }
}

// Export the singleton instance
export default AuthService.getInstance();




