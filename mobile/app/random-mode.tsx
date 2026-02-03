import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function RandomScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🎲</Text>
      <Text style={styles.title}>Random Drill Mode</Text>
      <Text style={styles.subtitle}>Get ready for action!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff8e1',
  },
  icon: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ff9900',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
  }
});