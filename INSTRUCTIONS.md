# 🏠 Khadamati - Application de Services à Domicile

Application mobile professionnelle pour connecter clients et travailleurs de services à domicile.

## 📋 Fonctionnalités Implémentées

### ✅ Authentification
- ✅ Inscription Client et Travailleur avec formulaires séparés
- ✅ Connexion avec email et mot de passe
- ✅ Déconnexion sécurisée
- ✅ Protection des routes selon le type d'utilisateur

### ✅ Interface Client
- ✅ **Page d'accueil** : Parcours et recherche des services
  - Liste des catégories de services (Plombier, Électricien, Peintre, etc.)
  - Recherche par nom ou métier
  - Filtrage par catégorie
- ✅ **Profils des travailleurs** : Vue détaillée avec notes, tarifs, coordonnées
- ✅ **Réservation** : Formulaire complet pour créer une demande de service
- ✅ **Mes réservations** : Suivi de toutes les demandes (en attente, acceptées, terminées)
- ✅ **Messages** : Page prête pour la messagerie en temps réel
- ✅ **Profil** : Affichage et gestion des informations personnelles

### ✅ Interface Travailleur
- ✅ **Demandes** : Liste des demandes de services reçues
  - Accepter ou refuser les demandes
  - Suivi du statut de chaque demande
- ✅ **Messages** : Page prête pour la messagerie avec les clients
- ✅ **Profil** : Profil professionnel complet avec note moyenne, tarifs, description

## 🚀 Configuration Requise

### 1. Configuration Supabase (IMPORTANT !)

Avant de tester l'application, vous DEVEZ créer les tables dans votre base de données Supabase :

1. Connectez-vous à https://nxopzxwoywhbykqbqrai.supabase.co
2. Allez dans l'onglet **SQL Editor**
3. Copiez et exécutez TOUTES les requêtes SQL du fichier `SUPABASE_SETUP.md`
4. Vérifiez que les tables sont créées dans **Table Editor**

**Sans cette étape, l'application ne fonctionnera pas !**

### 2. Démarrage de l'Application

```bash
npm start
# ou
yarn start
# ou
bun start
```

Scannez le QR code avec **Expo Go** sur votre téléphone.

## 📱 Test de l'Application

### Étape 1 : Créer un compte Travailleur
1. Lancez l'application
2. Cliquez sur "Je suis un travailleur"
3. Remplissez le formulaire d'inscription avec :
   - Nom complet
   - Email
   - Mot de passe
   - Téléphone
   - Adresse
   - **Métier** (ex: Plombier, Électricien)
   - **Description** de vos services
   - **Tarif** horaire en DH
4. Cliquez sur "S'inscrire"

### Étape 2 : Créer un compte Client
1. Déconnectez-vous du compte travailleur
2. Sur l'écran d'accueil, cliquez sur "Je suis un client"
3. Remplissez le formulaire d'inscription
4. Cliquez sur "S'inscrire"

### Étape 3 : Tester la Réservation
1. Connecté en tant que client, parcourez les travailleurs
2. Cliquez sur un travailleur pour voir son profil détaillé
3. Cliquez sur "Réserver ce service"
4. Remplissez :
   - Date (format: YYYY-MM-DD, ex: 2025-01-15)
   - Heure (format: HH:MM, ex: 14:00)
   - Description du service souhaité
5. Cliquez sur "Envoyer la demande"

### Étape 4 : Accepter une Demande (Travailleur)
1. Déconnectez-vous et reconnectez-vous avec le compte travailleur
2. Allez dans l'onglet "Demandes"
3. Vous verrez la demande du client
4. Cliquez sur "Accepter" ou "Refuser"

## 🎨 Design et UX

- **Design mobile-first** avec interfaces propres et modernes
- **Couleurs professionnelles** : Bleu (#2563EB) pour les clients, Vert (#10B981) pour les travailleurs
- **Animations fluides** et transitions naturelles
- **Icons Lucide** pour une meilleure lisibilité
- **Layouts adaptés** aux différentes tailles d'écran

## 📊 Architecture Technique

### Stack Technique
- **Frontend** : React Native + Expo SDK 54
- **Backend** : Supabase (PostgreSQL + Auth)
- **State Management** : React Query + Context API (@nkzw/create-context-hook)
- **Navigation** : Expo Router (file-based routing)
- **Styling** : React Native StyleSheet
- **Type Safety** : TypeScript strict mode

### Structure des Dossiers
```
app/
├── auth/              # Écrans d'authentification
│   ├── welcome.tsx    # Choix client/travailleur
│   ├── signin.tsx     # Connexion
│   └── signup.tsx     # Inscription
├── (client)/          # Interface client
│   └── (tabs)/
│       ├── (home)/    # Recherche et réservation
│       ├── bookings/  # Mes réservations
│       ├── messages/  # Messagerie
│       └── profile/   # Profil client
└── (worker)/          # Interface travailleur
    └── (tabs)/
        ├── requests/  # Demandes reçues
        ├── messages/  # Messagerie
        └── profile/   # Profil professionnel
```

## 🔐 Sécurité

- ✅ **Row Level Security (RLS)** activé sur toutes les tables
- ✅ **Politiques d'accès** : Les utilisateurs ne peuvent voir que leurs propres données
- ✅ **Authentification sécurisée** via Supabase Auth
- ✅ **Validation des données** côté client et serveur

## 🚧 Fonctionnalités Futures

Les éléments suivants sont prêts pour une implémentation future :

1. **Messagerie en temps réel** : La structure est en place, utiliser Supabase Realtime
2. **Système de notation** : Les champs existent dans la base de données
3. **Upload de photos** : Utiliser Supabase Storage pour les photos de profil
4. **Notifications push** : Alertes pour nouvelles demandes/messages
5. **Géolocalisation** : Trouver des travailleurs à proximité
6. **Historique et statistiques** : Tableau de bord pour les travailleurs
7. **Paiement intégré** : Intégration d'une passerelle de paiement

## 📝 Notes Importantes

1. **Format des dates** : Utilisez le format YYYY-MM-DD (ex: 2025-01-15)
2. **Format des heures** : Utilisez le format HH:MM (ex: 14:00)
3. **Base de données** : DOIT être configurée avant le premier test
4. **Expo Go** : L'application est compatible avec Expo Go pour les tests

## 🐛 Dépannage

### L'application ne charge pas les travailleurs
- Vérifiez que vous avez créé les tables Supabase
- Vérifiez que vous avez des comptes travailleurs enregistrés
- Vérifiez votre connexion internet

### Impossible de créer un compte
- Vérifiez que les tables `clients` et `travailleurs` existent
- Vérifiez les politiques RLS dans Supabase
- Vérifiez que l'email n'est pas déjà utilisé

### Les demandes n'apparaissent pas
- Vérifiez que la table `services` existe avec les bonnes relations
- Vérifiez que vous êtes connecté avec le bon compte
- Vérifiez les logs dans la console Supabase

## 🎯 Prochaines Étapes Recommandées

1. Tester complètement le flux client → travailleur
2. Ajouter des données de test supplémentaires
3. Implémenter la messagerie en temps réel
4. Ajouter le système de notation après service
5. Implémenter l'upload de photos de profil
6. Ajouter la géolocalisation pour trouver des travailleurs à proximité

---

**Application créée avec ❤️ pour Khadamati**
