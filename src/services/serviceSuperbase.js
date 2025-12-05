import { createClient } from '@supabase/supabase-js';

// Récupération de l'ID d'application (obligatoire pour l'environnement Canvas)
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// La librairie Platform est souvent utilisée en React Native. Si vous êtes sur Web/React pur, 
// vous pouvez simplement utiliser 'undefined' pour le storage.
const Platform = { OS: 'web' }; 

// --- CONFIGURATION SUPABASE ---
// 🚨 TRÈS CRITIQUE : REMPLACEZ CES VALEURS PAR VOS CLÉS RÉELLES DE VOTRE PROJET SUPABASE !
const SUPABASE_URL = "https://zdzgtmgwflfvevasyaqn.supabase.co"; 
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpkemd0bWd3ZmxmdmV2YXN5YXFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MzAzOTUsImV4cCI6MjA4MDAwNjM5NX0.HF6uqbb2nDanKakfDCnuc-XRt1qqFwcxaXHtinLzYMo"; 

// Initialisation du client Supabase
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Utilise le stockage local par défaut pour le web.
    storage: Platform.OS === 'web' ? window.localStorage : undefined, 
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Important pour éviter les problèmes d'URL hash
  },
});

// ----------------------------------------------------------------
// --- FONCTIONS D'AUTHENTIFICATION & PROFIL ---
// ----------------------------------------------------------------

export const signInWithPassword = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  
  if (error) { throw new Error(error.message); }
  if (!data.session || !data.user) { throw new Error("Connexion réussie mais aucune session ou utilisateur retourné."); }
  
  return data; 
};

export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) { throw new Error(error.message); }
};

/**
 * RÉCUPÈRE le profil complet du travailleur.
 */
export const getTravailleurProfile = async (userId) => {
    const { data: profile, error } = await supabase
        .from('travailleur') 
        .select('*')
        .eq('user_id', userId) 
        .single(); 

    if (error && error.code !== 'PGRST116') {
        console.error("Erreur de récupération du profil:", error);
        throw new Error("Erreur lors du chargement des données du travailleur.");
    }
    return profile;
};

/**
 * NOUVEAU : CRÉE le profil 'travailleur' après la création de l'utilisateur Supabase.
 * @param {string} userId L'UID de l'utilisateur Supabase.
 * @param {string} username Le nom de l'utilisateur.
 * @param {string} agenceId L'ID de l'agence (peut être null).
 */
export const createTravailleurProfile = async ({ userId, agenceId = null, username}) => {
    // Assurez-vous que les colonnes correspondent à votre schéma de table 'travailleur'
    const dataToInsert = {
        user_id: userId,
        agence_id: agenceId,
        username: username,
        is_admin: false, // Par défaut, un nouvel utilisateur n'est pas admin
        // Ajoutez ici d'autres champs obligatoires (ex: created_at) si non gérés par la DB
    };
    
    const { data, error } = await supabase
        .from('travailleur')
        .insert([dataToInsert])
        .select()
        .single();
        
    if (error) {
        console.error("Erreur lors de la création du profil travailleur:", error);
        throw new Error(`Échec de la création du profil: ${error.message}`);
    }
    return data;
};

// ----------------------------------------------------------------
// --- FONCTIONS DE DONNÉES (FETCHERS/MUTATIONS) ---
// ----------------------------------------------------------------
// (Les autres fonctions restent inchangées)

export const fetchRecettes = async () => {
  const { data, error } = await supabase
    .from('recette') 
    .select('*, service:service(nom)') 
    .order('date', { ascending: false });

  if (error) {
    console.error('Erreur lors du chargement des recettes:', error);
    throw new Error(error.message || 'Échec de la récupération des recettes.');
  }
  return data;
};

export const createRecette = async (recetteData) => {
  
  // Le payload est exactement l'objet passé par le formulaire.
  // console.log("Payload d'insertion:", recetteData); // Pour le débogage si besoin
  
  const { data, error } = await supabase
    .from('recette')
    .insert([recetteData]) // On insère directement les données propres du formulaire
    .select()
    .single(); 

  if (error) {
    // Log l'erreur complète pour aider à identifier l'origine du message 'client'
    console.error('Erreur lors de la création de la recette:', error); 
    if (error.code === '42501') {
      throw new Error("Opération bloquée par la sécurité (RLS). Vérifiez les permissions.");
    }
    throw new Error(error.message || 'Échec de la création de la recette.'); 
  }

  return data;
};

export const fetchAgences = async () => {
    const { data, error } = await supabase
        .from('agence') 
        .select('id, nom, adresse, date_creation')
        .order('nom', { ascending: true });

    if (error) {
        console.error("Erreur lors du chargement des agences:", error);
        throw new Error("Impossible de charger la liste des agences.");
    }
    return data;
};

export const fetchServices = async () => {
    const { data, error } = await supabase
        .from('service') 
        .select('id, nom')
        .order('nom', { ascending: true });

    if (error) {
        console.error("Erreur lors du chargement des services:", error);
        throw new Error("Impossible de charger la liste des services.");
    }
    return data;
};



// --- NOUVELLES FONCTIONS POUR LES DÉPENSES ---

/**
 * Récupère toutes les dépenses pour une agence donnée, avec jointure sur la catégorie.
 * @param {string} agenceId - L'ID de l'agence pour filtrer les dépenses.
 */
export const fetchDepenses = async (agenceId) => {
  // Assurez-vous que votre table de dépenses s'appelle 'depense' et joint la table 'categorie_depense'
  const { data, error } = await supabase
    .from('depense') 
    .select('*, categorie_depense:categorie_depense_id(nom)') // Utilise la relation
    .eq('agence_id', agenceId) // Filtre par agence
    .order('date', { ascending: false });

  if (error) {
    console.error('Erreur lors du chargement des dépenses:', error);
    throw new Error(error.message || 'Échec de la récupération des dépenses.');
  }
  
  // Mappe les données pour simplifier l'accès à la catégorie (similaire à la recette)
  return data.map(depense => ({
      ...depense,
      // Renomme la propriété imbriquée pour être plus clair dans le composant
      categorie: depense.categorie_depense, 
      categorie_id: depense.categorie_depense_id // Garde l'ID pour le filtre
  }));
};

/**
 * Récupère toutes les catégories de dépenses.
 */
export const fetchCategoriesDepense = async () => {
    const { data, error } = await supabase
      .from('categorie_depense')
      .select('id, nom')
      .order('nom', { ascending: true });

    if (error) {
      console.error('Erreur lors du chargement des catégories de dépenses:', error);
      throw new Error(error.message || 'Échec de la récupération des catégories.');
    }
    return data;
};
