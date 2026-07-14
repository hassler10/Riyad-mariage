# Riyad Mariage - Plateforme de Gestion des Membres

## Concept & Vision

Une plateforme élégante et professionnelle pour l'agence matrimoniale Riyad Mariage en Côte d’Ivoire. L'interface évoque le raffinement et la sérénité, avec des tons dorés et bleus profonds. L'expérience utilisateur est fluide et intuitive, permettant une gestion efficace des membres, couples et rencontres.

## Design Language

### Aesthetic Direction
Style **"Élégance Ivoirienne Moderne"** - Sophistication épurée avec des touches chaleureuses et contemporaines. Design card-based avec des ombres douces et des bordures subtiles.

### Color Palette
- **Primary**: `#1E3A5F` (Bleu profond - confiance et professionnalisme)
- **Secondary**: `#D4AF37` (Or - élégance et tradition)
- **Accent**: `#8B5A2B` (Bronze - chaleur)
- **Background**: `#FAF8F5` (Creme tres leger)
- **Surface**: `#FFFFFF` (Blanc pur pour les cartes)
- **Text Primary**: `#1F2937` (Gris fonce)
- **Text Secondary**: `#6B7280` (Gris moyen)
- **Success**: `#059669` (Vert emeraude)
- **Warning**: `#D97706` (Orange)
- **Error**: `#DC2626` (Rouge)

### Typography
- **Headings**: Playfair Display (serif élégant)
- **Body**: Inter (sans-serif moderne et lisible)
- **Fallbacks**: Georgia, system-ui, sans-serif

### Spatial System
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
- Border radius: 8px (cards), 6px (buttons), 4px (inputs)
- Max content width: 1400px

### Motion Philosophy
- Transitions douces: 200ms ease-out
- Hover effects subtils avec élévation
- Fade-in pour les chargement de pages
- Aucune animation excessive - sérieux professionnel

## Layout & Structure

### Navigation
- **Header fixe**: Logo, titre de l'agence, navigation principale
- **Sidebar** (desktop): Menu de navigation avec icônes
- **Menu mobile**: Hamburger menu avec overlay

### Pages
1. **Tableau de bord** - Vue d'ensemble avec statistiques
2. **Membres** - Liste et gestion des membres inscrits
3. **Couples** - Suivi des couples formés
4. **Rencontres** - Historique des rencontres
5. **Paramètres** - Configuration (logo, export)

### Responsive Strategy
- Desktop: Sidebar visible, layout multi-colonnes
- Tablet: Sidebar collapsible, 2 colonnes
- Mobile: Menu hamburger, 1 colonne

## Features & Interactions

### Gestion des Membres
- **Ajout**: Formulaire complet avec upload de photos
  - Photo d'identité (portrait)
  - Photo corps entier
- **Champs**:
  - Nom et prénom (requis)
  - Lieu de résidence (saisie libre : ville, commune ou quartier)
  - Numéro de téléphone (validation format)
  - Profession
  - Statut matrimonial (menu déroulant: Célibataire, En couple, Marié(e), Divorcé(e), Veuf/Veuve)
  - Statut reception (Reçu, Non reçu, En attente)
  - Observations (textarea)
- **Actions**: Voir, Modifier, Supprimer, Exporter
- **Recherche**: Par nom, téléphone, statut
- **Pagination**: 20 items par page

### Gestion des Couples
- **Champs**:
  - Nom et prénom du membre 1
  - Nom et prénom du membre 2
  - Date de visite
  - Date de rencontre
  - Date de rencontre avec l'imam
  - Appréciation (menu déroulant: En cours, Séparé, Abouti)
  - Observations
- **Actions**: Voir détail, Modifier, Supprimer, Exporter

### Gestion des Rencontres
- **Champs**:
  - Nom et prénom Personne 1
  - Nom et prénom Personne 2
  - Numéro de téléphone
  - Date de rencontre
  - Observations
- **Actions**: Voir, Modifier, Supprimer, Exporter

### Export Excel
- Export par catégorie (Membres, Couples, Rencontres)
- Export global
- Colonnes personnalisables
- Format: .xlsx

### Upload Logo
- Prévisualisation du logo
- Support PNG, JPG, SVG
- Taille max: 2MB

## Component Inventory

### Boutons
- **Primary**: Fond or, texte blanc, hover: léger assombrissement
- **Secondary**: Fond transparent, bordure or, hover: fond creme
- **Danger**: Fond rouge pour suppression
- **États**: default, hover, active, disabled, loading

### Inputs
- **Text/Number**: Bordure grise, focus: bordure or avec ombre
- **Select/Dropdown**: Styled select avec chevron
- **File Upload**: Zone de drop avec preview
- **Date Picker**: Input avec calendar picker

### Cards
- Fond blanc, ombre subtle, border-radius 8px
- Header avec titre et actions
- Hover: légère élévation

### Tables
- Header: Fond creme, texte bold
- Rows: Alternance subtile
- Hover: Highlight line
- Actions: Icônes discretes

### Modals
- Overlay sombre (opacity 50%)
- Card centrée avec animation fade
- Close button en haut à droite

### Navigation
- Active item: Fond or léger, bordure gauche or
- Hover: Background subtle

## Technical Approach

### Stack
- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Excel**: xlsx library
- **File Upload**: Local storage with base64

### Data Model

```
members
├── id (uuid, pk)
├── firstName (varchar)
├── lastName (varchar)
├── residence (varchar)
├── phone (varchar)
├── profession (varchar)
├── status (enum: single, couple, married, divorced, widowed)
├── receptionStatus (enum: received, not_received, pending)
├── observations (text)
├── idPhoto (text, base64)
├── fullPhoto (text, base64)
├── createdAt (timestamp)
└── updatedAt (timestamp)

couples
├── id (uuid, pk)
├── member1Id (uuid, fk)
├── member2Id (uuid, fk)
├── visitDate (date)
├── meetingDate (date)
├── imamMeetingDate (date)
├── appreciation (enum: in_progress, separated, successful)
├── observations (text)
├── createdAt (timestamp)
└── updatedAt (timestamp)

meetings
├── id (uuid, pk)
├── person1Name (varchar)
├── person1Phone (varchar)
├── person2Name (varchar)
├── person2Phone (varchar)
├── meetingDate (date)
├── observations (text)
├── createdAt (timestamp)
└── updatedAt (timestamp)

settings
├── id (uuid, pk)
├── logo (text, base64)
└── updatedAt (timestamp)
```

### API Routes
- `GET/POST /api/members` - Liste/Création membres
- `GET/PUT/DELETE /api/members/[id]` - CRUD membre
- `GET/POST /api/couples` - Liste/Création couples
- `GET/PUT/DELETE /api/couples/[id]` - CRUD couple
- `GET/POST /api/meetings` - Liste/Création rencontres
- `GET/PUT/DELETE /api/meetings/[id]` - CRUD rencontre
- `GET/PUT /api/settings` - Paramètres (logo)
- `GET /api/export/members` - Export Excel membres
- `GET /api/export/couples` - Export Excel couples
- `GET /api/export/meetings` - Export Excel rencontres
