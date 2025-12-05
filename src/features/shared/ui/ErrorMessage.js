import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

export default ErrorMessage;

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    padding: 10,
    backgroundColor: '#ffe6e6',
    borderRadius: 8,
    width: '100%',
  },
  text: {
    color: '#ff3333',
    fontSize: 14,
  },
});
