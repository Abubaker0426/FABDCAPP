// import React, { createContext, useContext, useState } from 'react';
// import { AppContextType } from '../types/types';

// const AppContext = createContext<AppContextType>({
//   locations: [], setLocations: () => { }, outwardTableData: [], setOutwardTableData: () => { }, inwardTableData: [], setInwardTableData: () => { }, submittedDCNumbers: [], setSubmittedDCNumbers: () => { },
// });

// export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [locations, setLocations] = useState<string[]>([]);
//   const [outwardTableData, setOutwardTableData] = useState<any[]>([]);
//   const [inwardTableData, setInwardTableData] = useState<any[]>([]);
//   const [submittedDCNumbers, setSubmittedDCNumbers] = useState<string[]>([]);

//   return (
//     <AppContext.Provider
//       value={{
//         locations, setLocations, outwardTableData, setOutwardTableData, inwardTableData, setInwardTableData, submittedDCNumbers, setSubmittedDCNumbers,
//       }}
//     >
//       {children}
//     </AppContext.Provider>
//   );
// };

// export const useAppContext = () => useContext(AppContext);



import React, { createContext, useContext, useState } from 'react';
import { Location } from '../types/types';

// interface Location {
//   location: string;
//   locationCode: string;
//   locationName: string;
//   locationType: string;
// }

interface AppContextType {
  locations: any[];
  setLocations: (locations: any[]) => void;
  selectedLocation: any;
  setSelectedLocation: (loc: any) => void;
  outwardTableData: any[];
  setOutwardTableData: (data: any[]) => void;
  inwardTableData: any[];
  setInwardTableData: (data: any[]) => void;
  submittedDCNumbers: string[];
  setSubmittedDCNumbers: (numbers: string[]) => void;
}

const AppContext = createContext<AppContextType>({
  locations: [],
  setLocations: () => { },
  selectedLocation: '',
  setSelectedLocation: () => { },
  outwardTableData: [],
  setOutwardTableData: () => { },
  inwardTableData: [],
  setInwardTableData: () => { },
  submittedDCNumbers: [],
  setSubmittedDCNumbers: () => { },
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<any>('');
  const [outwardTableData, setOutwardTableData] = useState<any[]>([]);
  const [inwardTableData, setInwardTableData] = useState<any[]>([]);
  const [submittedDCNumbers, setSubmittedDCNumbers] = useState<string[]>([]);

  return (
    <AppContext.Provider
      value={{
        locations,
        setLocations,
        selectedLocation,
        setSelectedLocation,
        outwardTableData,
        setOutwardTableData,
        inwardTableData,
        setInwardTableData,
        submittedDCNumbers,
        setSubmittedDCNumbers,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);