import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { DataTable } from 'react-native-paper';
import { TableValues } from '../types/types';

const CustomDataTable: React.FC<TableValues> = ({ data }) => {
  return (
    <ScrollView horizontal>
      <DataTable style={styles.container}>
        <DataTable.Header style={styles.header}>
          <DataTable.Title style={styles.cell}>S.No</DataTable.Title>
          <DataTable.Title style={styles.cell}>DC Number</DataTable.Title>
          <DataTable.Title style={styles.cell}>Out Name</DataTable.Title>
          <DataTable.Title style={styles.cell}>Token No</DataTable.Title>
          <DataTable.Title style={styles.cell}>Out Phone No</DataTable.Title>
          <DataTable.Title style={styles.cell}>Out Location</DataTable.Title>
          <DataTable.Title style={styles.cell}>Out Date</DataTable.Title>
          <DataTable.Title style={styles.cell}>In Name</DataTable.Title>
          <DataTable.Title style={styles.cell}>In Phone No</DataTable.Title>
          <DataTable.Title style={styles.cell}>In Token</DataTable.Title>
          <DataTable.Title style={styles.cell}>In Location</DataTable.Title>
          <DataTable.Title style={styles.cell}>In Date</DataTable.Title>
        </DataTable.Header>

        {data.map((item, index) => (
          <DataTable.Row key={index} style={styles.row}>
            <DataTable.Cell style={styles.cell}>{index + 1}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.dcNumber}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.outName}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.outTokenNumber}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.outMobile}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.outLocation}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{new Date(item.outDcTime).toLocaleDateString()}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.inName}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.inMobile}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.inTokenNumber}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.inLocation}</DataTable.Cell>
            <DataTable.Cell style={styles.cell}>{item.inDcTime ? new Date(item.inDcTime).toLocaleDateString() : ''}</DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 10,
  },
  header: {
    backgroundColor: '#f5f5f5',
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  cell: {
    minWidth: 100,
    padding: 5,
    fontWeight: 'bold',
    borderRightWidth: 1,
    borderRightColor: '#eeeeee',
  },
});

export default CustomDataTable;