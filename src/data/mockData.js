// src/data/mockData.js

const MOCK_RECETTES = [
    { id: 'r1', nom_service: 'Vente Logiciel A', montant: 500.00, categorie: 'Vente', date: '2025-12-01' },
    { id: 'r2', nom_service: 'Abonnement Mensuel', montant: 150.00, categorie: 'Abonnement', date: '2025-12-05' },
    { id: 'r3', nom_service: 'Prestation Conseil', montant: 350.00, categorie: 'Prestation', date: '2025-12-10' },
    { id: 'r4', nom_service: 'Vente Matériel B', montant: 700.00, categorie: 'Vente', date: '2025-12-15' },
    { id: 'r5', nom_service: 'Frais de gestion', montant: 50.00, categorie: 'Abonnement', date: '2025-12-20' },
];

const MOCK_DEPENSES = [
    { id: 'd1', service: 'Internet', montant: 45.00, description: 'Facture Orange', date: '2025-12-02' },
    { id: 'd2', service: 'Electricité', montant: 80.00, description: 'Facture SNEL', date: '2025-12-03' },
    { id: 'd3', service: 'Transport', montant: 25.00, description: 'Essence', date: '2025-12-06' },
    { id: 'd4', service: 'Maintenance', montant: 120.00, description: 'Réparation machine', date: '2025-12-11' },
];

export { MOCK_RECETTES, MOCK_DEPENSES };