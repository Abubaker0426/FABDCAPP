export type RootStackParamList = {
  Home: undefined;
  InwardOutward: {
    location: string;
    locationName?: string;
    scannedData?: string;
  };
  Inward: {
    location: string;
    locationName?: string;
    scannedData?: string;
  };
  Outward: {
    location: string;
    locationName?: string;
    scannedData?: string;
  };
  Scanner: {
    returnScreen: string;
  };
};
