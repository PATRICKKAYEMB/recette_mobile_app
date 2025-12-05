import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker'; 
// --- Import du Picker ---
import { Picker } from '@react-native-picker/picker'; 

import TopBar from '../../shared/ui/TopBar';


// Liste des services possibles pour le Picker
const servicesOptions = ['Electricité', 'Internet', 'Eau', 'Maintenance', 'Transport', 'Autre'];

const DepenseCreateScreen = ({ navigation }) => {
  // L'état 'service' va maintenant stocker la valeur sélectionnée du Picker
  const [service, setService] = useState('Autre'); 
  const [montant, setMontant] = useState('');
  const [description, setDescription] = useState('');
  
  // Date Picker States
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Fonction utilitaire pour formater une date en chaîne 'AAAA-MM-JJ'
  const formatDateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = () => {
    const dateFormatted = formatDateToString(selectedDate);
    
    if (!service || !montant || !description || !selectedDate) {
        alert("Veuillez remplir tous les champs.");
        return;
    }

    console.log('Dépense créée :', { service, montant, description, date: dateFormatted });
    alert('Dépense enregistrée !');
    navigation.goBack();
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
    }
  };


  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <TopBar title="Ajouter une Dépense" />

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          
          {/* --- 1. Service / Catégorie (Picker) --- */}
          <Text style={styles.label}>Service / Catégorie</Text>
          <View style={styles.pickerWrapper}>
            <Picker
                selectedValue={service}
                onValueChange={(itemValue) => setService(itemValue)}
                style={styles.pickerStyle}
                itemStyle={Platform.OS === 'android' ? styles.pickerItemStyleAndroid : null}
            >
                {servicesOptions.map((s) => (
                    <Picker.Item 
                        key={s} 
                        label={s} 
                        value={s} 
                        color={'#333'}
                    />
                ))}
            </Picker>
          </View>

          {/* --- 2. Montant --- */}
          <Text style={styles.label}>Montant</Text>
          <TextInput
            value={montant}
            onChangeText={setMontant}
            placeholder="Entrer le montant (FC)"
            keyboardType="numeric"
            style={styles.input}
          />

          {/* --- 3. Description --- */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Entrer la description de la dépense"
            style={[styles.input, styles.textArea]}
            multiline={true}
            numberOfLines={4}
          />

          {/* --- 4. Date (DatePicker) --- */}
          <Text style={styles.label}>Date de la Dépense</Text>
          <TouchableOpacity 
            style={styles.dateInputContainer} 
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateDisplayText}>{formatDateToString(selectedDate)}</Text>
          </TouchableOpacity>
          
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
            />
          )}

          {/* --- 5. Bouton Enregistrer --- */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Enregistrer la Dépense</Text>
          </TouchableOpacity>
        </ScrollView>

      
      </View>
    </KeyboardAvoidingView>
  );
};

export default DepenseCreateScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  content: { padding: 16, paddingBottom: 100 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5, color: '#333' },
  
  // --- Champs de Saisie Standard ---
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    fontSize: 15,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top', 
  },

  // --- 1. Styles du Picker (liste déroulante) ---
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc', 
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    // Hauteur pour Android
    height: Platform.OS === 'android' ? 50 : 150, 
    justifyContent: 'center',
    marginBottom: 5, // Ajouté pour espacement
  },
  pickerStyle: {
    width: '100%',
    height: Platform.OS === 'ios' ? 150 : 'auto', 
  },
  pickerItemStyleAndroid: {
    fontSize: 15,
    color: '#333',
  },

  // --- 4. Styles DatePicker ---
  dateInputContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    marginTop: 5,
  },
  dateDisplayText: {
    fontSize: 15,
    color: '#333',
  },

  // --- 5. Styles Bouton Enregistrer ---
  submitButton: {
    backgroundColor: '#e74c3c', // Rouge/Orange des dépenses
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  submitButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // Les styles de boutons de catégorie inutilisés ont été retirés
});