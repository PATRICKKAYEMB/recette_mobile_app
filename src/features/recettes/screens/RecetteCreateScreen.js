import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, Alert, ActivityIndicator } from 'react-native'; 
import DateTimePicker from '@react-native-community/datetimepicker'; 
import { Picker } from '@react-native-picker/picker'; 
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'; 
import { useAuth } from '../../../context/AuthContext'; 
import { createRecette, fetchServices } from '../../../services/serviceSuperbase'; 

import TopBar from '../../shared/ui/TopBar';


const RecetteCreateScreen = ({ navigation }) => {
  // --- États du Formulaire ---
  const [montant, setMontant] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(null); 
  
  // Date Picker States
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // --- Contexte Auth et Query ---
  const { agenceId } = useAuth(); 
  const queryClient = useQueryClient();

  // --- Définition des Mutations/Queries ---

  // Récupération de la liste des services depuis Supabase
  const { 
      data: services = [], 
      isLoading: isLoadingServices, 
      error: servicesError 
  } = useQuery({
      queryKey: ['services'],
      queryFn: fetchServices,
  });
    
  // Mutation TanStack Query pour l'insertion 
  const mutation = useMutation({
    mutationFn: createRecette, 
    onSuccess: (data) => {
        queryClient.invalidateQueries(['recettes']); 
        Alert.alert('Succès', 'Recette enregistrée avec succès!', [
            { text: "OK", onPress: () => navigation.goBack() }
        ]);
    },
    onError: (error) => {
        console.error("Erreur lors de l'enregistrement:", error.message);
        const msg = error.message || "Une erreur inconnue est survenue.";
        Alert.alert("Échec", `Impossible d'enregistrer la recette. Erreur: ${msg}`);
    },
  });
    
  // Initialiser le service sélectionné avec le premier ID s'il est disponible
  React.useEffect(() => {
    if (services.length > 0 && selectedServiceId === null) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);
    
  // Vérifie si le formulaire doit être désactivé
  const isFormDisabled = mutation.isPending || isLoadingServices || !agenceId || services.length === 0;


  // Fonction utilitaire pour formater une date en chaîne 'AAAA-MM-JJ'
  const formatDateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = () => {
    // 1. Validation de base
    const parsedMontant = parseFloat(montant);
    if (isNaN(parsedMontant) || parsedMontant <= 0) {
        Alert.alert("Erreur", "Le montant doit être un nombre positif.");
        return;
    }
    
    if (!selectedServiceId) {
        Alert.alert("Erreur", "Veuillez sélectionner un service.");
        return;
    }

    // 2. Vérification de l'Agence
    if (!agenceId) {
        Alert.alert("Erreur", "ID d'agence non trouvé. Veuillez vous reconnecter.");
        return;
    }
    
    // 3. Préparation des données d'insertion
    const recetteData = {
        agence_id: agenceId, 
        montant: parsedMontant,
        date: formatDateToString(selectedDate),
        service_id: selectedServiceId, // Clé étrangère du service
    };

    // 4. Envoi via la mutation TanStack Query
    mutation.mutate(recetteData);
  };
  
  // --- CORRECTION DU DATEPICKER ICI ---
  const onDateChange = (event, date) => {
    // 1. Masquer le sélecteur immédiatement. 
    // Cela empêche la boucle sur Android où l'UI native interagit mal avec le setState.
    setShowDatePicker(false); 

    // 2. Mettre à jour la date UNIQUEMENT si une date a été sélectionnée (type 'set').
    // Si l'utilisateur a annulé (type 'dismissed'), 'date' peut être null ou undefined,
    // et nous ne faisons rien, mais nous avons déjà masqué le sélecteur à l'étape 1.
    if (event.type === 'set' && date) {
      setSelectedDate(date);
    }
  };
  // --- FIN DE CORRECTION ---


  // --- Affichage de l'état de chargement des services (Plein écran) ---
  if (isLoadingServices) {
    return (
        <View style={[styles.container, styles.centerContent]}>
            <TopBar title="Ajouter une Recette" />
            <ActivityIndicator size="large" color="#27ae60" />
            <Text style={styles.loadingText}>Chargement des services disponibles...</Text>
        </View>
    );
  }
  
  if (servicesError) {
    return (
        <View style={[styles.container, styles.centerContent]}>
            <TopBar title="Ajouter une Recette" />
            <Text style={styles.errorTitle}>Erreur de Services</Text>
            <Text style={styles.errorMessage}>Impossible de charger les services : {servicesError.message}</Text>
        </View>
    );
  }


  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <TopBar title="Ajouter une Recette" />

        <ScrollView 
            contentContainerStyle={styles.scrollContent} 
            style={styles.contentArea} 
            keyboardShouldPersistTaps="handled"
        >
          {mutation.isPending && ( 
             <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#27ae60" />
                <Text style={styles.loadingText}>Enregistrement en cours...</Text>
            </View>
          )}
            
          {/* --- 1. SÉLECTION DU SERVICE (Picker dynamique) --- */}
          <Text style={styles.label}>Service ou Produit Vendu</Text>
          <View style={[styles.pickerWrapper, { opacity: isFormDisabled ? 0.6 : 1 }]}>
            <Picker
                selectedValue={selectedServiceId}
                onValueChange={(itemValue) => setSelectedServiceId(itemValue)}
                style={styles.pickerStyle}
                itemStyle={Platform.OS === 'android' ? styles.pickerItemStyleAndroid : null}
                enabled={!isFormDisabled}
            >
                {services.length > 0 ? (
                    services.map((service) => (
                        <Picker.Item 
                            key={service.id} 
                            label={service.nom} 
                            value={service.id} 
                            color={'#333'}
                        />
                    ))
                ) : (
                     <Picker.Item label="Aucun service disponible" value={null} />
                )}
            </Picker>
          </View>
          
          {/* --- 2. Montant --- */}
          <Text style={styles.label}>Montant reçu</Text>
          <TextInput
            value={montant}
            onChangeText={setMontant}
            placeholder="Entrer le montant (FC)"
            keyboardType="numeric"
            style={styles.input}
            editable={!isFormDisabled}
          />

          {/* --- 3. Date (DatePicker) --- */}
          <Text style={styles.label}>Date de la Recette</Text>
          <TouchableOpacity 
            style={styles.dateInputContainer} 
            onPress={() => setShowDatePicker(true)}
            disabled={isFormDisabled}
          >
            <Text style={styles.dateDisplayText}>{formatDateToString(selectedDate)}</Text>
          </TouchableOpacity>
          
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange} // Utilisation de la nouvelle fonction corrigée
            />
          )}

          {/* --- 4. Bouton Enregistrer --- */}
          <TouchableOpacity 
            style={[styles.submitButton, { opacity: isFormDisabled ? 0.6 : 1 }]} 
            onPress={handleSubmit}
            disabled={isFormDisabled}
          >
            {mutation.isPending ? (
                 <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.submitButtonText}>Enregistrer la Recette</Text>
            )}
          </TouchableOpacity>
          
          {/* Afficher l'ID d'agence pour le débogage */}
          <Text style={styles.debugText}>Agence ID: {agenceId || 'Non défini'}</Text>
          <Text style={styles.debugText}>Service ID sélectionné: {selectedServiceId || 'Non défini'}</Text>

        </ScrollView>

      
      </View>
    </KeyboardAvoidingView>
  );
};

export default RecetteCreateScreen;

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  contentArea: {
    flex: 1, 
  },
  scrollContent: { 
    padding: 16, 
    paddingBottom: 40,
  },
  
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#c0392b',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#27ae60',
    fontWeight: 'bold',
  },
  
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5, color: '#333' },
  
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    fontSize: 15,
  },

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

  submitButton: {
    backgroundColor: '#27ae60', // Vert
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
  debugText: {
    marginTop: 10,
    fontSize: 12,
    color: '#777',
    textAlign: 'center',
  }
});