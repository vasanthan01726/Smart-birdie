// app/fixed-mode.tsx
import React from 'react';
import { View, Text, StyleSheet} from 'react-native';


const zones = [
  ['Left-Far', 'Center-Far', 'Right-Far'],
  ['Left-Medium', 'Center-Medium', 'Right-Medium'],
  ['Left-Near', 'Center-Near', 'Right-Near'],
];

const feedOptions = [5, 10, 15, 20, 30, 50];

export default function FixedModeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Fixed Mode</Text>
      <Text style={styles.label}>Number of feeds</Text>


    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff', padding: 20 },
  header: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginVertical: 50, paddingTop: 20, color: '#009999' },
  label: { fontSize: 18, marginTop: 50, marginBottom: 15, color: '#009999' },
  
});