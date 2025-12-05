import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import TopBar from '../../shared/ui/TopBar';
import BottomBar from '../../shared/ui/BottomBar';
import { Input, Button } from '../../shared/ui';

const DepenseUpdateScreen = ({ route }) => {
  const { id, montant: initialMontant, titre: initialTitre } = route.params || {};
  const [titre, setTitre] = useState(initialTitre || `Dépense ${id}`);
  const [montant, setMontant] = useState(initialMontant || '');

  const handleUpdate = () => {
    console.log('Mise à jour dépense:', { titre, montant });
    // Ici tu peux ajouter la logique pour mettre à jour la dépense
    alert('Dépense mise à jour !');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f5f6fa' }}
      behavior={Platform.OS === 'ios' ? 'padding' : null}
    >
      <TopBar title="Modifier Dépense" />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.formContainer}>
          <Input
            placeholder="Titre de la dépense"
            value={titre}
            onChangeText={setTitre}
          />
          <Input
            placeholder="Montant"
            value={montant}
            onChangeText={setMontant}
            keyboardType="numeric"
          />

          <Button title="Mettre à jour" onPress={handleUpdate} />
        </View>
      </ScrollView>

      <BottomBar />
    </KeyboardAvoidingView>
  );
};

export default DepenseUpdateScreen;

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 80,
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
