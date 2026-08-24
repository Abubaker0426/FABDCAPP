// export interface Location {
//   id: string;
//   name: string;
// }

export interface Location {
  // id: string;
  location: string;
  locationCode: string;
  locationName: string;
  locationType: string;

}

export interface InwardData {
  dcNumber: string;
  location: string;
  name: string;
  phoneNo: string;
  tokenNumber: string;
}

export interface OutwardData {
  dcNumber: string;
  location: string;
  name: string;
  phoneNo: string;
  tokenNumber: string;
}
export interface TableData {
  dcNumber: string;
  outName: string;
  outTokenNumber: string;
  outMobile: number;
  outLocation: string;
  outDcTime: string;
  inName: string;
  inMobile: number;
  inLocation: string;
  inDcTime: string;
  inTokenNumber: string;
}

export interface TableValues {
  data: TableData[];
}


export interface AppContextType {
  locations: string[];
  setLocations: (locations: string[]) => void;
  outwardTableData: any[];
  setOutwardTableData: (tableData: any[]) => void;
  inwardTableData: any[];
  setInwardTableData: (tableData: any[]) => void;
  submittedDCNumbers: string[];
  setSubmittedDCNumbers: (dcNumbers: string[]) => void;
}

export interface LocationResponse {
  locations: string[];
  // other fields if they exist
}



// ------------
 export interface DetailsPopupProps {
  visible: boolean;
  onDismiss: () => void;
  onSubmit: (
    name: string,
    phoneNo: string,
    tokenNumber: string,
    email: string,
    deviceId: string
  ) => void;
  dcNumber: string;
  displayLocation: string;
  email: string;
  deviceId: string;
}