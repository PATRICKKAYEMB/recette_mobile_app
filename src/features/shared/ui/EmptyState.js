import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const EmptyState = ({ message }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message || 'Aucune donnée disponible'}</Text>
    </View>
  );
};

export default EmptyState;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#555',
    fontSize: 16,
  },
});
