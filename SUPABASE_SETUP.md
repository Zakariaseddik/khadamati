# Configuration de la base de données Supabase pour Khadamati

## Instructions pour la configuration

### 1. Créer les tables dans Supabase

Accédez à votre projet Supabase (https://nxopzxwoywhbykqbqrai.supabase.co) et exécutez les requêtes SQL suivantes dans l'éditeur SQL :

```sql
-- Table clients
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT NOT NULL,
  adresse TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table travailleurs
CREATE TABLE travailleurs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT NOT NULL,
  adresse TEXT NOT NULL,
  metier TEXT NOT NULL,
  description TEXT NOT NULL,
  tarif NUMERIC NOT NULL,
  photo_url TEXT,
  note_moyenne NUMERIC DEFAULT 0,
  nombre_evaluations INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table services
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  travailleur_id UUID NOT NULL REFERENCES travailleurs(id) ON DELETE CASCADE,
  statut TEXT NOT NULL CHECK (statut IN ('en_attente', 'accepte', 'termine', 'annule')),
  date DATE NOT NULL,
  heure TEXT NOT NULL,
  description TEXT NOT NULL,
  note_client NUMERIC,
  commentaire_client TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('client', 'travailleur')),
  sender_id UUID NOT NULL,
  message TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_travailleurs_user_id ON travailleurs(user_id);
CREATE INDEX idx_services_client_id ON services(client_id);
CREATE INDEX idx_services_travailleur_id ON services(travailleur_id);
CREATE INDEX idx_messages_service_id ON messages(service_id);
```

### 2. Configurer les politiques de sécurité RLS (Row Level Security)

```sql
-- Activer RLS sur toutes les tables
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE travailleurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Politiques pour clients
CREATE POLICY "Les clients peuvent voir leur propre profil"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Les clients peuvent créer leur profil"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Les clients peuvent modifier leur profil"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

-- Politiques pour travailleurs
CREATE POLICY "Tout le monde peut voir les travailleurs"
  ON travailleurs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Les travailleurs peuvent créer leur profil"
  ON travailleurs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Les travailleurs peuvent modifier leur profil"
  ON travailleurs FOR UPDATE
  USING (auth.uid() = user_id);

-- Politiques pour services
CREATE POLICY "Les utilisateurs peuvent voir leurs services"
  ON services FOR SELECT
  TO authenticated
  USING (
    client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
    OR travailleur_id IN (SELECT id FROM travailleurs WHERE user_id = auth.uid())
  );

CREATE POLICY "Les clients peuvent créer des services"
  ON services FOR INSERT
  WITH CHECK (client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()));

CREATE POLICY "Les travailleurs peuvent modifier le statut"
  ON services FOR UPDATE
  USING (travailleur_id IN (SELECT id FROM travailleurs WHERE user_id = auth.uid()));

-- Politiques pour messages
CREATE POLICY "Les utilisateurs peuvent voir leurs messages"
  ON messages FOR SELECT
  TO authenticated
  USING (
    service_id IN (
      SELECT id FROM services
      WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
         OR travailleur_id IN (SELECT id FROM travailleurs WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Les utilisateurs peuvent envoyer des messages"
  ON messages FOR INSERT
  WITH CHECK (
    service_id IN (
      SELECT id FROM services
      WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
         OR travailleur_id IN (SELECT id FROM travailleurs WHERE user_id = auth.uid())
    )
  );
```

### 3. Vérification

Après avoir exécuté ces requêtes SQL :

1. Vérifiez que toutes les tables ont été créées dans l'onglet "Table Editor"
2. Vérifiez que RLS est activé sur toutes les tables
3. Testez l'inscription d'un compte client et d'un compte travailleur via l'application
4. Testez la création d'une réservation depuis le compte client

## Structure de l'application

### Interface Client
- **Accueil** : Recherche et parcours des services disponibles
- **Réservations** : Suivi de toutes les demandes de service
- **Messages** : Communication avec les travailleurs
- **Profil** : Gestion des informations personnelles

### Interface Travailleur
- **Demandes** : Vue et gestion des demandes de service reçues
- **Messages** : Communication avec les clients
- **Profil** : Gestion du profil professionnel et des tarifs
