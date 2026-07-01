
import axios from 'axios';
import { Alert } from 'react-native';

interface TokenResponse {
    access_token: string;
    expires_in: number;
}

// Configuration for Auth0

// export const AUTH_CONFIG = {
//     baseURL: 'https://test.api.fabtrakr.com',
//     auth: {
//         clientId: 'LpJkwIXWRa7op6r2aenhAzMMuYsOUgar',
//         clientSecret: 'WHKYwv5TSfHPHnYlE2RiBbOQE_K839gu3iwuyTfC2mc2sB3F4llpiejhW7tkJj6l',
//         audience: 'https://test.api.fabtrakr.com',
//         tokenEndpoint: 'https://fabtrakr-dev.us.auth0.com/oauth/token'
//     }
// };

export const AUTH_CONFIG = {
    baseURL: 'https://api.fabtrakr.com',

    auth: {
        clientId: 'j4jY7eXPLnSi6Ndt2sAGNUiUy0X4vocE',
        clientSecret: 'UOL5-fDLRjhpUICId3Jefvc-EVB0YhRe_azDuGwLnRjnCO4D_oH5MuahRBqMjn_W',
        audience: 'https://api.fabtrakr.com',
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
            const response = await axios({
                method,
                url: `${AUTH_CONFIG.baseURL}${endpoint}`,
                data: body,
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache',
                    Version: '8.0'
                }
            });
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
            Alert.alert('Error', `Request failed\n${(error as Error).message}`);
            throw error;
        }
    }
}

// Export the singleton instance
export default AuthService.getInstance();






// import axios from 'axios';
// import { Alert } from 'react-native';

// interface TokenResponse {
//     access_token: string;
//     expires_in: number;
// }

// // Use environment variables for sensitive data
// export const AUTH_CONFIG = {
//     baseURL: process.env.AUTH_BASE_URL || 'https://api.fabtrakr.com',
//     auth: {
//         clientId: process.env.AUTH_CLIENT_ID || 'Lj4jY7eXPLnSi6Ndt2sAGNUiUy0X4vocE',
//         clientSecret: process.env.AUTH_CLIENT_SECRET || 'UOL5-fDLRjhpUICId3Jefvc-EVB0YhRe_azDuGwLnRjnCO4D_oH5MuahRBqMjn_W',
//         audience: process.env.AUTH_AUDIENCE || 'https://api.fabtrakr.com',
//         tokenEndpoint: process.env.AUTH_TOKEN_ENDPOINT || 'https://dev-q9u-izlr.auth0.com/oauth/token'
//     }
// };

// class AuthService {
//     private static instance = new AuthService();
//     private token: string | null = null;
//     private tokenExpiry: Date | null = null;
//     private tokenRequest: Promise<string> | null = null;

//     private constructor() { }

//     static getInstance() {
//         return this.instance;
//     }

//     private async getNewToken(): Promise<string> {
//         try {
//             console.log('Requesting new token...');
//             const { data } = await axios.post<TokenResponse>(AUTH_CONFIG.auth.tokenEndpoint, {
//                 client_id: AUTH_CONFIG.auth.clientId,
//                 client_secret: AUTH_CONFIG.auth.clientSecret,
//                 audience: AUTH_CONFIG.auth.audience,
//                 grant_type: 'client_credentials'
//             });

//             if (!data.access_token) {
//                 throw new Error('No access token received');
//             }

//             this.token = data.access_token;
//             this.tokenExpiry = new Date(Date.now() + (data.expires_in - 300) * 1000); // Subtract 5 minutes for safety
//             console.log('Token successfully fetched:', this.token);
//             return data.access_token;
//         } catch (error: any) {
//             console.error('Token fetch failed:', error.response?.data || error.message);
//             throw new Error('Authentication failed');
//         }
//     }

//     async getToken(): Promise<string> {
//         if (this.tokenRequest) {
//             return this.tokenRequest;
//         }

//         if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
//             console.log('Using cached token');
//             return this.token;
//         }

//         this.tokenRequest = this.getNewToken();
//         try {
//             const token = await this.tokenRequest;
//             return token;
//         } finally {
//             this.tokenRequest = null;
//         }
//     }

//     getAuthHeaders = async () => {
//         const token = await this.getToken();
//         return {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json',
//             'Cache-Control': 'no-cache',
//             'Version': '8.0'
//         };
//     };

//     async request<T>(method: string, endpoint: string, body?: object): Promise<T> {
//         const makeRequest = async (token: string) => {
//             console.log(`Making ${method} request to ${endpoint}`);
//             const response = await axios({
//                 method,
//                 url: `${AUTH_CONFIG.baseURL}${endpoint}`,
//                 data: body,
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                     'Content-Type': 'application/json',
//                     'Cache-Control': 'no-cache',
//                     Version: '8.0'
//                 }
//             });
//             return response.data as T;
//         };

//         try {
//             const token = await this.getToken();
//             const data = await makeRequest(token);
//             return data;
//         } catch (error: any) {
//             if (axios.isAxiosError(error) && error.response?.status === 401) {
//                 console.warn('Token expired or invalid. Retrying with a new token...');
//                 this.token = null;
//                 this.tokenExpiry = null;
//                 try {
//                     const newToken = await this.getToken();
//                     const data = await makeRequest(newToken);
//                     return data;
//                 } catch (retryError) {
//                   //  console.error('Retry failed:', retryError.response?.data || retryError.message);
//                     Alert.alert('Error', `Authentication failed\n${(retryError as Error).message}`);
//                     throw retryError;
//                 }
//             }
//             console.error('Request failed:', error.response?.data || error.message);
//             Alert.alert('Error', `Request failed\n${(error as Error).message}`);
//             throw error;
//         }
//     }
// }

// // Export the singleton instance
// export default AuthService.getInstance();









// import axios from 'axios';
// import { Alert } from 'react-native';

// interface TokenResponse {
//     access_token: string;
//     expires_in: number;
// }

// export const AUTH_CONFIG = {
//     baseURL: 'https://test.api.fabtrakr.com',
//     auth: {
//         clientId: 'LpJkwIXWRa7op6r2aenhAzMMuYsOUgar',
//         clientSecret: 'WHKYwv5TSfHPHnYlE2RiBbOQE_K839gu3iwuyTfC2mc2sB3F4llpiejhW7tkJj6l',
//         audience: 'https://test.api.fabtrakr.com',
//         tokenEndpoint: 'https://fabtrakr-dev.us.auth0.com/oauth/token'
//     }
// };


// // export const AUTH_CONFIG = {
// //     baseURL: 'https://api.fabtrakr.com',
// //     auth: {
// //         clientId: 'Lj4jY7eXPLnSi6Ndt2sAGNUiUy0X4vocE',
// //         clientSecret: 'UOL5-fDLRjhpUICId3Jefvc-EVB0YhRe_azDuGwLnRjnCO4D_oH5MuahRBqMjn_W',
// //         audience: 'https://api.fabtrakr.com',
// //         tokenEndpoint: 'https://dev-q9u-izlr.auth0.com/oauth/token'
// //     }
// // };

// class AuthService {
//     private token: string | null = null;
//     private axiosInstance = axios.create();

//     constructor() {
//         this.setupInterceptors();
//     }

//     private async getToken(): Promise<string> {
//         if (this.token) return this.token;

//         try {
//             const { data } = await axios.post<TokenResponse>(AUTH_CONFIG.auth.tokenEndpoint, {
//                 client_id: AUTH_CONFIG.auth.clientId,
//                 client_secret: AUTH_CONFIG.auth.clientSecret,
//                 audience: AUTH_CONFIG.auth.audience,
//                 grant_type: 'client_credentials'
//             });

//             if (!data.access_token) {
//                 throw new Error('No access token received');
//             }

//             this.token = data.access_token;
//             return data.access_token;
//         } catch (error) {
//             console.error('Token fetch failed:', error);
//             throw new Error('Authentication failed');
//         }
//     }

//     private setupInterceptors() {
//         // Request interceptor to add auth token
//         this.axiosInstance.interceptors.request.use(
//             async (config) => {
//                 if (!config.url?.startsWith(AUTH_CONFIG.baseURL)) {
//                     return config;
//                 }

//                 const token = await this.getToken();
//                 config.headers.Authorization = `Bearer ${token}`;
//                 config.headers['Content-Type'] = 'application/json';
//                 config.headers['Cache-Control'] = 'no-cache';
//                 config.headers['Version'] = '8.0';
//                 return config;
//             },
//             (error) => Promise.reject(error)
//         );

//         // Response interceptor to handle 401 errors
//         this.axiosInstance.interceptors.response.use(
//             (response) => response,
//             async (error) => {
//                 const originalRequest = error.config;

//                 if (error.response?.status === 401 && !originalRequest._retry) {
//                     originalRequest._retry = true;
//                     this.token = null; // Clear expired token
//                     return this.axiosInstance(originalRequest);
//                 }

//                 return Promise.reject(error);
//             }
//         );
//     }

//     public async request<T>(method: string, endpoint: string, data?: any): Promise<T> {
//         try {
//             const response = await this.axiosInstance({
//                 method,
//                 url: `${AUTH_CONFIG.baseURL}${endpoint}`,
//                 data
//             });
//             return response.data;
//         } catch (error) {
//             if (axios.isAxiosError(error)) {
//                 Alert.alert('Error', `Request failed: ${error.message}`);
//             }
//             throw error;
//         }
//     }
// }

// // Create and export a singleton instance
// export const authService = new AuthService();