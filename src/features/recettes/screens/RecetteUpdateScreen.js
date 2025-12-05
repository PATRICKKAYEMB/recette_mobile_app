import React, { useState ,useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker'; 
import { Picker } from '@react-native-picker/picker'; 

import TopBar from '../../shared/ui/TopBar';
import BottomBar from '../../shared/ui/BottomBar';

// Liste des catégories de recettes possibles
const categoriesOptions = ['Abonnement', 'Logiciel', 'Prestation', 'Vente', 'Autre'];

// Fonction utilitaire pour formater une date en chaîne 'AAAA-MM-JJ'
const formatDateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const RecetteUpdateScreen = ({ route, navigation }) => {
  // Récupérer la recette passée en paramètre (si elle existe)
  const recetteInitiale = route.params?.recette || {}; 

  // --- États du Formulaire ---
  const [nomService, setNomService] = useState(recetteInitiale.nom_service || '');
  const [montant, setMontant] = useState(String(recetteInitiale.montant || '')); // Convertir en chaîne pour TextInput
  const [categorie, setCategorie] = useState(recetteInitiale.categorie || 'Autre'); 
  
  // Date Picker States
  // Tente de parser la date existante ou utilise la date actuelle
  const initialDate = recetteInitiale.date 
    ? new Date(Date.parse(recetteInitiale.date)) 
    : new Date();

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [showDatePicker, setShowDatePicker] = useState(false);


  // --- Logique de Soumission ---

  const handleUpdate = () => {
    const dateFormatted = formatDateToString(selectedDate);
    
    if (!nomService || !montant || !categorie || !selectedDate) {
        Alert.alert("Erreur", "Veuillez remplir tous les champs.");
        return;
    }

    const recetteModifiee = {
        id: recetteInitiale.id,
        nom_service: nomService,
        montant: parseFloat(montant),
        categorie: categorie,
        date: dateFormatted
    };

    console.log('Recette Modifiée :', recetteModifiee);
    Alert.alert("Succès", "Recette modifiée avec succès !");
    
    // Logique pour sauvegarder dans votre base de données/store...
    
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirmation",
      "Êtes-vous sûr de vouloir supprimer cette recette ?",
      [
        {
          text: "Annuler",
          style: "cancel"
        },
        { 
          text: "Supprimer", 
          onPress: () => {
            console.log('Recette Supprimée ID:', recetteInitiale.id);
            // Logique pour supprimer dans votre base de données/store...
            Alert.alert("Succès", "Recette supprimée !");
            navigation.goBack();
          },
          style: 'destructive' // Pour iOS, met le bouton en rouge
        }
      ]
    );
  };


  // --- Logique Date Picker ---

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
        <TopBar title={`Modifier Recette #${recetteInitiale.id}`} />

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          
          {/* --- 1. Nom du Service --- */}
          <Text style={styles.label}>Nom du Service / Client</Text>
          <TextInput
            value={nomService}
            onChangeText={setNomService}
            placeholder="Nom du Service / Client"
            style={styles.input}
          />
          
          {/* --- 2. Montant --- */}
          <Text style={styles.label}>Montant reçu</Text>
          <TextInput
            value={montant}
            onChangeText={setMontant}
            placeholder="Entrer le montant (FC)"
            keyboardType="numeric"
            style={styles.input}
          />

          {/* --- 3. Catégorie (Picker) --- */}
          <Text style={styles.label}>Catégorie de Recette</Text>
          <View style={styles.pickerWrapper}>
            <Picker
                selectedValue={categorie}
                onValueChange={(itemValue) => setCategorie(itemValue)}
                style={styles.pickerStyle}
                itemStyle={Platform.OS === 'android' ? styles.pickerItemStyleAndroid : null}
            >
                {categoriesOptions.map((cat) => (
                    <Picker.Item 
                        key={cat} 
                        label={cat} 
                        value={cat} 
                        color={'#333'}
                    />
                ))}
            </Picker>
          </View>

          {/* --- 4. Date (DatePicker) --- */}
          <Text style={styles.label}>Date de la Recette</Text>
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

          {/* --- 5. Boutons d'Action --- */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.deleteButton]} 
              onPress={handleDelete}
            >
              <Text style={styles.actionButtonText}>Supprimer</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, styles.updateButton]} 
              onPress={handleUpdate}
            >
              <Text style={styles.actionButtonText}>Enregistrer les modifications</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>

        <BottomBar />
      </View>
    </KeyboardAvoidingView>
  );
};

export default RecetteUpdateScreen;


// --- Styles (Réutilisés du formulaire de création) ---

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa' },
    content: { padding: 16, paddingBottom: 100 },
    label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5, color: '#333' },
    
    // Champs de Saisie Standard
    input: {
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 8,
      padding: 10,
      backgroundColor: '#fff',
      fontSize: 15,
    },
  
    // Styles du Picker
    pickerWrapper: {
      borderWidth: 1,
      borderColor: '#ccc', 
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: '#fff',
      height: Platform.OS === 'android' ? 50 : 150, 
      justifyContent: 'center',
      marginBottom: 5, 
    },
    pickerStyle: {
      width: '100%',
      height: Platform.OS === 'ios' ? 150 : 'auto', 
    },
    pickerItemStyleAndroid: {
      fontSize: 15,
      color: '#333',
    },
  
    // Styles DatePicker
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
  
    // --- NOUVEAUX STYLES D'ACTION ---
    actionButtonsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 30,
    },
    actionButton: {
      padding: 15,
      borderRadius: 10,
      flex: 1,
      alignItems: 'center',
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
      elevation: 5,
    },
    updateButton: {
      backgroundColor: '#27ae60', // Vert (Recettes)
      marginLeft: 10,
    },
    deleteButton: {
      backgroundColor: '#e74c3c', // Rouge (Supprimer)
      marginRight: 10,
    },
    actionButtonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
    },
});