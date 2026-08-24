import axios from 'axios';
import authService, { AUTH_CONFIG } from '../config/authConfig';
import { Location } from '../types/types';

// API endpoints using the auth servicem
export const fetchLocations = async (  latitude: number,  longitude: number): Promise<Location[]> => {
  try {
    const response = await authService.request<Location[]>(
      'GET','/service/validate/locations',
      { latitude,  longitude,}
    );

    console.log('[LocationDiagnostics] fetchLocations response data:', response);
    return response;
  } catch (error) {
    console.error('Error fetching validated locations:', error);
    throw error;
  }
};


// ----------------------------------------------------------------------------------------------------------------------------------------------------
export const postDcNumber = async (dcNumber: string, body: any) => {
  console.log("body", body);
  try {
    return await authService.request(
      'POST',
      `/fabdc/sageDc/dcNumber/${encodeURIComponent(dcNumber)}`,
      body
    );
  } catch (error) {
    console.error('Error posting DC number:', error);
    throw error;
  }
};

export const putDcNumber = async (
  dcNumber: string,
  body: any,
  inLocation: string,
  inName: string,
  inMobile: string,
  inTokenNumber: string,
  inDeviceId: string,
  inEmail: string
) => {
  try {
    return await authService.request(
      'PUT',
      `/fabdc/sageDc/dcNumber/${encodeURIComponent(dcNumber)}/${encodeURIComponent(inLocation)}/${encodeURIComponent(inName)}/${encodeURIComponent(inMobile)}/${encodeURIComponent(inTokenNumber)}/${encodeURIComponent(inDeviceId)}/${encodeURIComponent(inEmail)}`,
      body
    );
  } catch (error: any) {
    console.error('Error updating DC number:', error.response?.data || error.message);
    throw error;
  }
};

export const fetchUserDetails = async (dcNumber: string) => {
  try {
    return await authService.request(
      'GET',
      `/fabdc/sageDc/userDetails/dcNumber/${encodeURIComponent(dcNumber)}`
    );
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw error;
  }
};


export const fetchSageDetails = async (dcNumber: string) => {
  try {
    return await authService.request(
      'GET',
      `/fabdc/sageDc/sageDetails/dcNumber/${encodeURIComponent(dcNumber)}`
    );
  } catch (error) {
    console.error('Error fetching sage details:', error);
    throw error;
  }
};






// import axios from 'axios';
// import { authService, AUTH_CONFIG } from '../config/authConfig';

// export const fetchLocations = async (): Promise<string[]> => {
//   try {
//     const response = await axios.get(`${AUTH_CONFIG.baseURL}/service/locations`);
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching locations:', error);
//     throw error;
//   }
// };

// export const postDcNumber = (dcNumber: string, body: any) => {
//   return authService.request('POST', `/fabdc/sageDc/dcNumber/${dcNumber}`, body);
  
// };

// export const putDcNumber = (dcNumber: string, body: any, location: string, inName: string, inMobile: string, inTokenNumber: string) => {
//   return authService.request(
//     'PUT',
//     `/fabdc/sageDc/dcNumber/${dcNumber}/${location}/${inName}/${inMobile}/${inTokenNumber}`,
//     body
//   );
// };

// export const fetchUserDetails = (dcNumber: string) => {
//   return authService.request('GET', `/fabdc/sageDc/userDetails/dcNumber/${dcNumber}`);
// };

// export const fetchSageDetails = (dcNumber: string) => {
//   return authService.request('GET', `/fabdc/sageDc/sageDetails/dcNumber/${dcNumber}`);
// };