# Payroll App 📊

Application de gestion des fiches de paie moderne et sécurisée, développée avec JavaScript vanilla.

## 🌟 Fonctionnalités

- **Gestion des Employés**
  - Ajout, modification et suppression d'employés
  - Suivi des informations personnelles et professionnelles
  - Gestion des salaires et dates d'embauche

- **Gestion des Congés**
  - Demande de congés (annuel, maladie, sans solde)
  - Approbation des demandes
  - Suivi des jours de congés par employé

- **Génération de Fiches de Paie**
  - Calcul automatique des salaires
  - Prise en compte des heures supplémentaires
  - Gestion des primes et acomptes
  - Calcul des cotisations sociales et impôts
  - Export PDF des fiches de paie

- **Rapports et Historique**
  - Historique complet des fiches de paie
  - Rapports de salaires par période
  - Rapports de congés par employé
  - Export Excel des rapports

- **Multilingue**
  - Support Français, Anglais, Espagnol
  - Changement de langue dynamique

- **Thème Sombre/Clair**
  - Interface adaptée aux préférences utilisateur

- **Sécurité**
  - Sanitization des inputs utilisateur
  - Protection contre les attaques XSS
  - Validation des formulaires

## 🛠️ Technologies

- **JavaScript ES6+** (Vanilla)
- **Webpack** - Bundling
- **Babel** - Transpilation
- **HTML5 / CSS3**
- **LocalStorage** - Persistance des données

### Bibliothèques externes
- `html2pdf.js` - Export PDF
- `jspdf` - Génération PDF
- `xlsx` - Export Excel

## 📦 Installation

```bash
# Cloner le repository
git clone https://github.com/Nojo25-Sys/payroll-app.git
cd payroll-app

# Installer les dépendances
npm install
```

## 🚀 Utilisation

### Mode Développement
```bash
npm start
```
L'application sera accessible sur `http://localhost:8080`

### Mode Production
```bash
npm run build
```
Les fichiers compilés seront dans le dossier `dist/`

### Mode Watch
```bash
npm run dev
```
Recompilation automatique lors des modifications

## 🧪 Tests

```bash
# Exécuter les tests
npm test

# Exécuter les tests en mode watch
npm run test:watch
```

**Couverture des tests:**
- 21 tests unitaires
- Tests des modèles de données
- Tests des calculs de paie
- Tests de validation

## 📁 Structure du Projet

```
payroll-app/
├── css/
│   └── styles.css          # Styles de l'application
├── js/
│   ├── app.js              # Application principale
│   ├── employees.js       # Gestion des employés
│   ├── payroll.js         # Calculs de paie
│   ├── leaves.js           # Gestion des congés
│   ├── export.js           # Export PDF/Excel
│   ├── validation.js       # Validation des formulaires
│   ├── security.js         # Sécurité et sanitization
│   ├── storage.js          # Gestion du localStorage
│   ├── translations.js     # Traductions
│   ├── theme.js            # Gestion du thème
│   ├── utils.js            # Utilitaires
│   └── models.js           # Modèles de données
├── tests/
│   ├── models.test.js      # Tests des modèles
│   ├── payroll.test.js     # Tests de paie
│   └── validation.test.js # Tests de validation
├── index.html              # Page HTML principale
├── webpack.config.js       # Configuration Webpack
├── .babelrc                # Configuration Babel
├── .eslintrc.json          # Configuration ESLint
├── .prettierrc             # Configuration Prettier
└── package.json            # Dépendances et scripts
```

## 🎯 Fonctionnalités de Sécurité

- **Sanitization des inputs:** Échappement HTML pour prévenir XSS
- **Validation des données:** Vérification des emails, numéros, dates
- **Protection SIRET:** Validation des numéros SIRET français
- **Détection XSS:** Identification de patterns malveillants

## 🌍 Langues Supportées

- 🇫🇷 Français (par défaut)
- 🇬🇧 English
- 🇪🇸 Español

## 📊 Calculs de Paie

L'application calcule automatiquement:
- **Salaire de base:** Basé sur les jours travaillés
- **Heures supplémentaires:** Taux configurable
- **Prime:** Montant additionnel
- **Acompte:** Déduction sur le salaire net
- **Cotisations sociales:** Taux configurable (défaut: 23%)
- **Impôts:** Taux configurable (défaut: 8%)
- **Salaire net:** Salaire brut - cotisations - impôts - acompte

## 🔧 Configuration

Les paramètres de l'entreprise sont configurables dans l'onglet "Paramètres":
- Nom de l'entreprise
- Adresse et ville
- Numéro SIRET
- Taux de cotisations sociales
- Taux d'imposition
- Taux des heures supplémentaires

## 📝 Convention de Code

- **ESLint:** Linting automatique
- **Prettier:** Formatage du code
- **Tests:** Couverture des fonctions critiques

```bash
# Linter
npm run lint

# Formatter
npm run format
```

## 🤝 Contribution

Les contributions sont les bienvenues! Pour contribuer:

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier LICENSE pour plus de détails.

## 👨‍💻 Auteur

**Nojo25-Sys**

## 🙏 Remerciements

- Bibliothèques open-source utilisées
- Communauté JavaScript

---

**Note:** Cette application utilise le localStorage pour la persistance des données. Les données sont stockées localement dans le navigateur de l'utilisateur.
