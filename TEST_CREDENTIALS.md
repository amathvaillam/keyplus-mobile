# Test Credentials - KeyPlus Mobile App

## Comptes de test disponibles

### Résident (recommandé pour l'app mobile)

- **Email**: `sophie.martin@jardins.fr`
- **Mot de passe**: `Resident123!`
- **Rôle**: RESIDENT
- **Résidence**: Les Jardins de Montparnasse

### Autres comptes résidents

- `pierre.durand@jardins.fr` / `Resident123!`
- `isabelle.leroy@jardins.fr` / `Resident123!`
- `antoine.rousseau@parc.fr` / `Resident123!`
- `caroline.petit@parc.fr` / `Resident123!`
- `nicolas.bernard@parc.fr` / `Resident123!`

### Agent de sécurité

- **Email**: `security@jardins-montparnasse.fr`
- **Mot de passe**: `Security123!`
- **Rôle**: SECURITY

### Administrateur de résidence

- **Email**: `admin@jardins-montparnasse.fr`
- **Mot de passe**: `AdminJardins123!`
- **Rôle**: RESIDENCE_ADMIN

### Super administrateur

- **Email**: `superadmin@keyplus.com`
- **Mot de passe**: `SuperAdmin2024!`
- **Rôle**: SUPER_ADMIN

## Configuration API

L'application mobile se connecte à l'API locale via:

- **URL API**: `http://localhost:3001/api/v1`
- **Port forwarding USB**: Configuré pour rediriger le port 3001 du PC vers l'appareil Android

## Notes importantes

1. **Mode développement**: L'app est configurée en mode développement avec les updates Expo désactivées
2. **Connexion USB**: Assurez-vous que le port forwarding est actif avec `adb reverse tcp:3001 tcp:3001`
3. **API Backend**: L'API doit être démarrée sur le port 3001
4. **Base de données**: Les comptes sont créés lors du seeding initial (`npx prisma db seed`)

## Prochaines étapes après installation

1. Ouvrir l'app sur Android
2. Utiliser un compte résident pour tester la connexion
3. Vérifier l'accès aux fonctionnalités:
   - Dashboard utilisateur
   - Gestion des véhicules
   - Réservations de places
   - Profil utilisateur
