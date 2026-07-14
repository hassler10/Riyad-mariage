# Configuration Vercel — Riyad Mariage

## Important : nom des variables

L’application sécurisée actuelle **n’utilise pas `ADMIN_PASSWORD`**. Elle exige :

- `DATABASE_URL`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_SESSION_SECRET`

Ne pas ajouter `ADMIN_PASSWORD` à la place de `ADMIN_PASSWORD_HASH`, sinon `/api/auth/login` renverra une erreur 503.

## Ajouter les variables dans Vercel

1. Ouvrir le projet dans Vercel.
2. Aller dans **Settings → Environment Variables**.
3. Ajouter chaque variable pour **Production**.
4. Ajouter aussi les variables pour **Preview** si vous voulez tester les déploiements de branche.
5. Redéployer après l’ajout des variables.

### DATABASE_URL

Utiliser l’URL PostgreSQL distante fournie par Neon, Supabase, Railway, Render ou une base créée via Vercel.

Exemple de format :

```env
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
```

Ne jamais utiliser cette URL locale en production :

```env
postgresql://postgres:postgres@127.0.0.1:5432/app_db
```

Pour Vercel, préférer l’URL poolée fournie par votre fournisseur PostgreSQL.

### ADMIN_PASSWORD_HASH

Générer un hash scrypt localement. Cette commande demande le mot de passe sans l’écrire dans le code :

```bash
read -rsp "Mot de passe administrateur : " ADMIN_PLAIN; echo
ADMIN_PLAIN="$ADMIN_PLAIN" node - <<'NODE'
const crypto = require("crypto");
const password = process.env.ADMIN_PLAIN;
const salt = crypto.randomBytes(16);
crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (error, key) => {
  if (error) throw error;
  console.log(`scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`);
});
NODE
unset ADMIN_PLAIN
```

Copier uniquement la ligne `scrypt$...` dans Vercel comme valeur de :

```env
ADMIN_PASSWORD_HASH
```

### ADMIN_SESSION_SECRET

Générer une clé aléatoire :

```bash
openssl rand -base64 32 | tr '+/' '-_' | tr -d '='
```

Copier la valeur obtenue dans :

```env
ADMIN_SESSION_SECRET
```

Cette clé doit contenir au moins 32 caractères. La modifier déconnectera toutes les sessions administrateur existantes.

## Environnements Vercel

### Production

- Base PostgreSQL de production.
- `ADMIN_PASSWORD_HASH` du compte réel de l’agence.
- `ADMIN_SESSION_SECRET` de production.

### Preview

Recommandé : utiliser une base PostgreSQL de test séparée pour éviter que les inscriptions de test apparaissent dans les données réelles.

## Après l’ajout des variables

1. Aller dans **Deployments**.
2. Cliquer sur **Redeploy** sur le dernier déploiement.
3. Tester :
   - `/api/health`
   - `/public/accueil`
   - `/admin/login`
   - `/admin/supervision`
4. Se connecter avec le mot de passe utilisé pour générer le hash.

## Initialiser la base de production

Depuis un terminal avec la vraie `DATABASE_URL` de production :

```bash
DATABASE_URL="postgresql://..." npx drizzle-kit push
```

Vérifier les tables :

- `members`
- `couples`
- `meetings`
- `settings`
- `rate_limits`
- `audit_logs`
