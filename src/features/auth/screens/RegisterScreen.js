import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import {Input,Button} from '../../shared/ui/Input';

const RegisterScreen = () => {
  const navigation = useNavigation();

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Créer un compte</Text>

      <Input placeholder="Nom complet" />
      <Input placeholder="Email" keyboardType="email-address" />
      <Input placeholder="Mot de passe" secureTextEntry />
      <Input placeholder="Confirmer le mot de passe" secureTextEntry />

      <Button
        title="S'inscrire"
        onPress={() => {
          alert("Inscription testée (logique à venir)");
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

export default RegisterScreen;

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
