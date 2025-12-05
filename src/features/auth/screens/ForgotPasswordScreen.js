import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {Input,Button} from '../../shared/ui/Input';

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Mot de passe oublié</Text>

      <Input placeholder="Email" keyboardType="email-address" />

      <Button
        title="Réinitialiser le mot de passe"
        onPress={() => {
          alert("Réinitialisation testée (logique à venir)");
        }}
      />

      <View style={styles.links}>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 32,
    textAlign: 'center',
  },
  links: {
    marginTop: 24,
    width: '100%',
    alignItems: 'center',
  },
  linkText: {
    color: '#2e78b7',
    fontSize: 14,
  },
});
