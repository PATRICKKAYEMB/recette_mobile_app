import React, { useState, useMemo } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Platform, ActivityIndicator } from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker'; 

import { Picker } from '@react-native-picker/picker'; 
import { useQuery } from '@tanstack/react-query'; 
import { fetchRecettes, fetchServices } from "../../../services/serviceSuperbase"; 
import { useAuth } from "../../../context/AuthContext"; 

import TopBar from "../../shared/ui/TopBar";


// Fonction utilitaire pour formater une date en chaîne 'AAAA-MM-JJ'
// Nous utilisons getFullYear/getMonth/getDate pour garantir que nous prenons la date locale.
const formatDateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// --- NOUVELLE FONCTION CLÉ POUR LA NORMALISATION ---
// Convertit une date (objet Date ou chaîne AAAA-MM-JJ) en timestamp UTC de minuit
// pour une comparaison fiable.
const normalizeToMidnightUTC = (dateInput) => {
    let dateString;
    
    if (dateInput instanceof Date) {
        // Pour les objets Date de l'état, nous prenons la date locale 
        // et la convertissons en chaîne AAAA-MM-JJ.
        dateString = formatDateToString(dateInput);
    } else if (typeof dateInput === 'string') {
        // Pour la chaîne AAAA-MM-JJ de la base de données.
        dateString = dateInput;
    } else {
        return null; // Devrait jamais arriver
    }
    
    // Crée la date au format UTC pour le début de la journée (00:00:00Z)
    const parts = dateString.split('-');
    // Date.UTC(année, mois-1, jour) retourne le timestamp en millisecondes
    return Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
};


// Composant pour l'en-tête du tableau
const TableHeader = () => (
  <View style={styles.tableHeader}>
    <Text style={[styles.headerCell, { flex: 2 }]}>Service</Text>
    <Text style={[styles.headerCell, { flex: 1.5, textAlign: 'right' }]}>Montant</Text>
    <Text style={[styles.headerCell, { flex: 1.5, textAlign: 'right' }]}>Date</Text>
  </View>
);


export default function RecetteListScreen({ navigation }) {
  // Récupère l'ID de l'agence de l'utilisateur connecté
  const { agenceId } = useAuth();
  
  // --- État pour les Filtres ---
  const currentYear = new Date().getFullYear();
  // Les dates en état sont des objets Date locaux
  const [dateDebut, setDateDebut] = useState(new Date(currentYear, 0, 1)); 
  const [dateFin, setDateFin] = useState(new Date(currentYear, 11, 31));   
  const [serviceSelectionne, setServiceSelectionne] = useState(0); 

  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [currentPickerTarget, setCurrentPickerTarget] = useState('debut'); 

  // --- Date Picker Logic ---
  const showPicker = (target) => {
    setCurrentPickerTarget(target);
    setIsPickerVisible(true);
  };

  const handleDateChange = (event, selectedDate) => {
    setIsPickerVisible(Platform.OS === 'ios');
    if (selectedDate) {
      if (currentPickerTarget === 'debut') {
        setDateDebut(selectedDate);
      } else {
        // IMPORTANT : Pour la date de fin, nous nous assurons que l'heure est réglée 
        // à minuit locale (00:00:00) pour une conversion fiable de la date.
        selectedDate.setHours(0, 0, 0, 0); 
        setDateFin(selectedDate);
      }
    }
  };
  
  // --- Requêtes TanStack Query ---
  const { 
      data: recettesData = [],
      isLoading: isLoadingRecettes, 
      error: errorRecettes,
      refetch: refetchRecettes 
  } = useQuery({
      queryKey: ['recettes', agenceId],
      queryFn: () => fetchRecettes(agenceId),
      enabled: !!agenceId,
  });

  const {
      data: servicesData = [],
      isLoading: isLoadingServices,
      error: errorServices,
  } = useQuery({
      queryKey: ['services'],
      queryFn: fetchServices,
  });

  const servicesPourPicker = useMemo(() => {
      return [{ id: 0, nom: "Tous les services" }, ...servicesData];
  }, [servicesData]);

  // --- LOGIQUE DE FILTRAGE PAR DATE CORRIGÉE ---
  const recettesFiltrees = useMemo(() => {
    if (isLoadingRecettes || errorRecettes) return []; 

    // 1. Normalisation des dates de filtre en timestamps UTC
    const dateDebutTimestamp = normalizeToMidnightUTC(dateDebut);
    
    // Pour inclure toute la dernière journée, nous avançons la date de fin d'un jour.
    const dateFinPlusUnJour = new Date(dateFin);
    dateFinPlusUnJour.setDate(dateFinPlusUnJour.getDate() + 1);
    const dateFinTimestamp = normalizeToMidnightUTC(dateFinPlusUnJour);

    if (dateDebutTimestamp === null || dateFinTimestamp === null) return recettesData; // Fallback
    
    // Filtrage principal
    return recettesData.filter(recette => {
      // Filtrage par Service/Catégorie
      const matchService = serviceSelectionne === 0 || recette.service_id === serviceSelectionne;
      
      // 2. Normalisation de la date de la recette en timestamp UTC
      const recetteDateTimestamp = normalizeToMidnightUTC(recette.date);
      
      // 3. Comparaison numérique: la date de la recette doit être >= dateDebut et < dateFin (du jour suivant)
      const matchDate = (
          recetteDateTimestamp !== null && 
          recetteDateTimestamp >= dateDebutTimestamp && 
          recetteDateTimestamp < dateFinTimestamp
      );
      
      return matchService && matchDate;
    });
  }, [recettesData, dateDebut, dateFin, serviceSelectionne, isLoadingRecettes, errorRecettes]);

  // --- Affichage du statut (Chargement ou Erreur) ---
  if (isLoadingRecettes || isLoadingServices) {
      return (
          <View style={[styles.container, styles.centerContent]}>
              <ActivityIndicator size="large" color="#3498db" />
              <Text style={{ marginTop: 10, color: '#3498db' }}>Chargement des données...</Text>
          </View>
      );
  }

  if (errorRecettes || errorServices) {
      const errorMessage = errorRecettes?.message || errorServices?.message || "Une erreur inconnue est survenue.";
      return (
          <View style={[styles.container, styles.centerContent]}>
              <Text style={styles.errorTitle}>Erreur de Connexion aux Données</Text>
              <Text style={styles.errorMessage}>{errorMessage}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={refetchRecettes}>
                  <Text style={styles.retryButtonText}>Réessayer</Text>
              </TouchableOpacity>
          </View>
      );
  }
  
  // Le composant rend le contenu normal si les données sont chargées avec succès
  return (
    <View style={styles.container}>
      <TopBar title="Liste des Recettes" onRefresh={refetchRecettes} />

      {/* --- Section de Filtrage --- */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filtrer les Recettes</Text>
        
        {/* Filtre par Date (Bouton DatePicker) */}
        <View style={styles.dateFilterGroup}>
            {/* Date de Début */}
            <TouchableOpacity style={styles.dateInputContainer} onPress={() => showPicker('debut')}>
                <Text style={styles.label}>Début:</Text>
                <View style={styles.dateDisplay}>
                    {/* Affiche l'objet Date mis à jour */}
                    <Text style={styles.dateText}>{formatDateToString(dateDebut)}</Text>
                </View>
            </TouchableOpacity>

            {/* Date de Fin */}
            <TouchableOpacity style={styles.dateInputContainer} onPress={() => showPicker('fin')}>
                <Text style={styles.label}>Fin:</Text>
                <View style={styles.dateDisplay}>
                    {/* Affiche l'objet Date mis à jour */}
                    <Text style={styles.dateText}>{formatDateToString(dateFin)}</Text>
                </View>
            </TouchableOpacity>
        </View>

        {/* --- Filtre par Service (Picker natif) --- */}
        <View style={styles.pickerCategoryContainer}>
            <Text style={styles.label}>Sélectionner le Service:</Text>
            <View style={styles.pickerWrapper}>
                <Picker
                    selectedValue={serviceSelectionne}
                    onValueChange={(itemValue) => setServiceSelectionne(itemValue)}
                    style={styles.pickerStyle}
                    itemStyle={Platform.OS === 'android' ? styles.pickerItemStyleAndroid : null}
                >
                    {servicesPourPicker.map((service) => (
                        <Picker.Item 
                            key={service.id} 
                            label={service.nom} 
                            value={service.id} 
                            color={service.id === 0 ? '#7f8c8d' : '#34495e'}
                        />
                    ))}
                </Picker>
            </View>
        </View>
      </View>
      {/* --------------------------- */}

      {/* --- Date Picker Modal/Component (inchangé) --- */}
      {isPickerVisible && (
        <DateTimePicker
          value={currentPickerTarget === 'debut' ? dateDebut : dateFin}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}
      
      <TableHeader />

      <FlatList
        data={recettesFiltrees}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate("RecetteUpdate", { recette: item })}
            style={styles.tableRow}
          >
            <Text style={[styles.dataCell, { flex: 2 }]}>{item.service.nom}</Text> 
            <Text style={[styles.dataCell, { flex: 1.5, textAlign: 'right', fontWeight: 'bold', color: '#27ae60' }]}>
              {item.montant} FC
            </Text>
            <Text style={[styles.dataCell, { flex: 1.5, textAlign: 'right' }]}>{item.date}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
            <Text style={styles.noResultsText}>Aucune recette trouvée pour les filtres sélectionnés.</Text>
        )}
      />

    </View>
  );
}

// --- Styles mis à jour pour les indicateurs de chargement/erreur ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 80, 
  },
  centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
  },
  // Styles de Filtre
  filterSection: {
    marginTop:20,
    padding: 15,
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10,
  },
  filterTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 10,
      color: '#34495e',
  },
  dateFilterGroup: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
  },
  dateInputContainer: {
      flex: 1,
      marginRight: 10,
  },
  label: {
      fontSize: 12,
      color: '#7f8c8d',
      marginBottom: 2,
  },
  dateDisplay: {
      borderWidth: 1,
      borderColor: '#3498db', 
      padding: 10,
      borderRadius: 5,
      backgroundColor: '#ecf0f1',
      alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  
  // --- NOUVEAUX STYLES DE PICKER DE CATÉGORIE ---
  pickerCategoryContainer: {
    marginTop: 10,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 5,
    overflow: 'hidden', 
    backgroundColor: '#fff',
    // Hauteur pour Android pour qu'il s'affiche correctement
    height: Platform.OS === 'android' ? 50 : 150, 
    justifyContent: 'center', 
  },
  pickerStyle: {
    width: '100%',
    height: Platform.OS === 'ios' ? 150 : 'auto', // iOS utilise un spinner plus grand
  },
  pickerItemStyleAndroid: {
    fontSize: 14,
    color: '#34495e',
  },
  // Styles Tableau (inchangés)
  tableHeader: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#3498db', 
    borderBottomWidth: 1,
    borderBottomColor: '#2c3e50',
    marginHorizontal: 10,
    borderRadius: 5,
  },
  headerCell: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff', 
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 0, 
    alignItems: 'center',
    shadowColor: 'transparent',
    elevation: 0,
  },
  dataCell: {
    fontSize: 14,
    color: '#333',
    paddingHorizontal: 4,
  },
  // Styles d'erreur et de réessai
  errorTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#e74c3c',
      marginBottom: 10,
  },
  errorMessage: {
      fontSize: 16,
      color: '#7f8c8d',
      textAlign: 'center',
      paddingHorizontal: 20,
      marginBottom: 20,
  },
  retryButton: {
      backgroundColor: '#3498db',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 5,
  },
  retryButtonText: {
      color: '#fff',
      fontWeight: 'bold',
  },
  noResultsText: {
      textAlign: 'center',
      marginTop: 20,
      fontSize: 16,
      color: '#95a5a6',
  }
});