import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppNavigator from './src/navigation/navigation';
// 🚨 Importation du fournisseur de contexte d'authentification
import { AuthProvider } from './src/context/AuthContext';

const queryClient = new QueryClient(

  {
  defaultOptions: {
    queries: {
      // Désactive le rafraîchissement automatique lors du changement de fenêtre 
      // pour les applications mobiles, sauf si nécessaire.
      staleTime: 5 * 60 * 1000, // 5 minutes de données 'fraîches'
    },
  },
}
);

export default function App() {
  return (
    // 🚨 Le AuthProvider doit envelopper le navigateur pour que tous les écrans (y compris LoginScreen)
    // aient accès à la fonction signIn via le hook useAuth().
    <QueryClientProvider client={queryClient}>

        <AuthProvider>
              <AppNavigator />
        </AuthProvider>
    </QueryClientProvider>
  );
}