# Don de Soi, le site de la bibliothèque

Site statique (HTML, CSS, JavaScript) hébergé gratuitement sur GitHub Pages, avec un catalogue de livres stocké dans Supabase (offre gratuite).

| Page | Fichier |
| --- | --- |
| Accueil | `index.html` |
| Bibliothèque et recherche | `bibliotheque.html` |
| Ateliers bien-être | `ateliers.html` |
| Le bar (infusions et jus détox) | `bar.html` |
| Portail administrateur | `admin.html` (lien discret dans le pied de page) |

Tant que Supabase n'est pas configuré, le site fonctionne en **mode démonstration** : des livres d'exemple sont affichés, et le portail admin enregistre uniquement dans le navigateur.

## 1. Mettre le site en ligne (GitHub Pages)

1. Fusionnez la branche dans `main`.
2. Sur GitHub : **Settings > Pages > Build and deployment > Source : GitHub Actions**.
3. Le workflow `.github/workflows/pages.yml` publie le site à chaque push sur `main`.
   Adresse : `https://jeanbresson2004-cyber.github.io/Biblioth-que-don-de-soi/`

## 2. Configurer le catalogue (Supabase)

1. Créez un compte gratuit sur [supabase.com](https://supabase.com) puis un nouveau projet.
2. **SQL Editor > New query** : collez le contenu de `supabase/schema.sql` et cliquez sur **Run**.
3. **Authentication > Users > Add user** : créez le compte administrateur (e-mail et mot de passe), en cochant « Auto confirm user ».
4. **Authentication > Sign In / Providers > Email** : désactivez « Allow new users to sign up » pour que personne d'autre ne puisse créer de compte.
5. **Project Settings > API** : copiez l'URL du projet et la clé `anon public`, puis collez-les dans `js/config.js` :

   ```js
   window.DDS_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJ...",
   };
   ```

   La clé `anon` est publique par conception. La sécurité repose sur les règles RLS : tout le monde peut lire le catalogue, seul le compte administrateur peut écrire.
6. Commitez et poussez : le site se redéploie tout seul. Rendez-vous sur `/admin.html`, connectez-vous et ajoutez vos livres.

## Tester en local

```bash
python3 -m http.server 8000
```

puis ouvrez <http://localhost:8000>.

## Personnaliser

- Textes, horaires, adresse, prix du bar et détails des ateliers : directement dans les fichiers HTML.
- Couleurs et typographies : variables en haut de `css/style.css`.
- Adresse postale et e-mail de contact : pied de page dans `js/main.js`, carte « Nous trouver » et « Nous écrire » dans `index.html`, boutons dans `bibliotheque.html` et `ateliers.html`.
