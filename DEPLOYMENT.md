# Mise en ligne — Riyad Mariage Côte d’Ivoire

## Architecture recommandée

- **Application web** : Vercel, avec HTTPS automatique et déploiement depuis GitHub.
- **Base de données** : PostgreSQL managé (Neon, Supabase, Railway ou Render).
- **Domaine** : domaine de l’agence relié à Vercel, par exemple `riyadmariage.ci`.

Le fichier `vercel.json` est déjà présent. Vercel détectera automatiquement Next.js et exécutera `npm run build`.

## Procédure Vercel

1. Mettre le projet dans un dépôt GitHub privé.
2. Dans Vercel, choisir **Add New Project** puis importer le dépôt.
3. Laisser le framework **Next.js** détecté automatiquement.
4. Créer une base PostgreSQL de production chez votre fournisseur.
5. Dans Vercel → **Project Settings → Environment Variables**, ajouter les variables ci-dessous pour **Production** et, si nécessaire, Preview.
6. Redéployer après l’ajout des variables.
7. Ajouter le domaine dans **Domains**, puis vérifier HTTPS.
8. Tester `/api/health`, `/public/accueil` et `/admin/login` après le déploiement.

## Variables d’environnement obligatoires

```env
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
# Vercel/serverless : utiliser l’URL PostgreSQL poolée et un plafond bas.
DB_POOL_MAX=5
ADMIN_PASSWORD_HASH=scrypt$<sel-base64url>$<hash-base64url>
ADMIN_SESSION_SECRET=<cle-secrete-aleatoire-d-au-moins-32-caracteres>
```

Ne jamais mettre ces valeurs dans GitHub, dans `vercel.json`, dans le code ou dans une capture d’écran.

## Ajouter le mot de passe administrateur

L’application exige un hash scrypt. Elle refuse la connexion si le hash ou la clé de session sont absents.

Générer le hash sur votre ordinateur :

```bash
node -e 'const c=require("crypto"),p=process.argv[1],s=c.randomBytes(16);c.scrypt(p,s,64,{N:16384,r:8,p:1},(_,k)=>console.log(`scrypt$${s.toString("base64url")}$${k.toString("base64url")}`))' "VotreMotDePasseFort"
```

Copier la sortie dans `ADMIN_PASSWORD_HASH` sur Vercel. Utiliser une phrase secrète d’au moins 16 caractères, unique pour l’agence, avec majuscules, minuscules, chiffres et symbole.

Générer la clé de session :

```bash
node -e 'console.log(require("crypto").randomBytes(32).toString("base64url"))'
```

Copier cette valeur dans `ADMIN_SESSION_SECRET`. Changer cette clé invalide toutes les sessions existantes.

## Base de données

1. Renseigner l’URL PostgreSQL de production dans `DATABASE_URL`.
2. Depuis un environnement disposant de cette variable, appliquer le schéma :

```bash
npx drizzle-kit push
```

3. Vérifier que les tables suivantes existent : `members`, `couples`, `meetings`, `settings`, `rate_limits`, `audit_logs`.
4. Activer les sauvegardes automatiques et tester une restauration.

La configuration Drizzle lit désormais `DATABASE_URL` depuis l’environnement (`drizzle.config.ts`) et ne contient plus d’URL locale en dur.

## Vérifications après déploiement

- `/api/health` renvoie `{"ok":true}`.
- `/public/accueil` est accessible sans connexion.
- `/public` permet une inscription et crée un membre en statut « En attente ».
- `/admin/login` accepte le mot de passe configuré.
- `/admin/supervision` est inaccessible sans session.
- Une connexion réussie apparaît dans le journal d’audit.
- Une tentative incorrecte apparaît comme avertissement.
- Le filtre par action et l’export Excel du journal fonctionnent.
- Une activité suspecte affiche l’alerte rouge.
- Les photos PNG/JPEG/WebP de moins de 2 Mo sont acceptées ; les autres sont refusées.
- Le logo et les coordonnées réels de l’agence sont configurés.

## Données et confidentialité

Les photos, téléphones et profils sont des données personnelles :

- limiter les accès PostgreSQL ;
- conserver les sauvegardes dans un espace privé ;
- ne jamais journaliser mot de passe, token, adresse IP, téléphone ou photo ;
- prévoir une procédure de correction et de suppression sur demande ;
- remplacer les coordonnées d’exemple dans `src/app/public/accueil/page.tsx`.

## Accès

- Plateforme publique : `/public/accueil`
- Formulaire d’inscription : `/public`
- Confidentialité : `/public/confidentialite`
- Connexion administrateur : `/admin/login`
- Supervision : `/admin/supervision`
