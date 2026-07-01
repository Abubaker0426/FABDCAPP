import React from 'react';
import { StyleSheet, ScrollView, Text } from 'react-native';
import { DataTable } from 'react-native-paper';

type CustomDataTableProps = {
    data: any[];
};

const CustomDataTable: React.FC<CustomDataTableProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <Text style={styles.noDataText}>No data available.</Text>;
    }

    return (
        <ScrollView horizontal={true}>
            <DataTable>
                {/* Table Header */}
                <DataTable.Header>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>DC Number</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>Trans Date</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>Item No</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell, styles.itemDescCell]}>Item Desc</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>From Location</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>To Location</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>Quantity</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>Unit</DataTable.Title>
                    <DataTable.Title style={[styles.cell, styles.headerCell]}>Entered By</DataTable.Title>
                </DataTable.Header>

                {/* Table Rows */}
                {data.map((item, index) => (
                    <DataTable.Row key={index}>
                        <DataTable.Cell style={styles.cell}>{item.dcNumber}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.transDate}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.itemNo}</DataTable.Cell>
                        <DataTable.Cell style={[styles.cell, styles.itemDescCell]}>{item.itemDesc}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.fromLocation}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.toLocation}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.quantity}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.unit}</DataTable.Cell>
                        <DataTable.Cell style={styles.cell}>{item.enteredBy}</DataTable.Cell>
                    </DataTable.Row>
                ))}
            </DataTable>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    cell: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 8,
        width: 120, // Fixed width for each column
        justifyContent: 'center', // Center content horizontally
    },
    headerCell: {
        backgroundColor: '#f1f1f1', // Optional: Add background color to header
        fontWeight: 'bold', // Optional: Make header text bold
    },
    itemDescCell: {
        width: 200, // Increased width for the Item Desc column
    },
    noDataText: {
        textAlign: 'center',
        marginTop: 20,
        fontSize: 16,
        color: '#888',
    },
});

export default CustomDataTable;