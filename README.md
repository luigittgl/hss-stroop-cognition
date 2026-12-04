# Couleurs et mots : une réplication de l'effet Stroop (1935)

**▶ Passer l'expérience : https://luigittgl.github.io/stroop-experience/**

Projet du cours *Approches expérimentales de la cognition* (HSS) : programmer une expérience cognitive, la faire passer à une dizaine de personnes et analyser les résultats, de façon reproductible.

L'expérience est une page web sans aucune dépendance (HTML + JavaScript) : elle tourne dans n'importe quel navigateur récent, en ligne via GitHub Pages ou hors ligne en ouvrant `index.html`. L'analyse est un script Python (et un notebook qui l'explique pas à pas).

---

## 1. But de l'expérience

Stroop (1935) a montré une **asymétrie** frappante entre deux activités pourtant très proches :

- **nommer la couleur de l'encre** d'un mot de couleur écrit dans une autre couleur (le mot *rouge* écrit en bleu → dire « bleu ») prend beaucoup plus de temps que nommer la couleur de simples carrés : **+74 %** (63,3 s → 110,3 s pour 100 items, expérience 2) ;
- **lire le mot** est à peine ralenti quand l'encre est d'une autre couleur que quand il est imprimé en noir : **+5,6 %** (41,0 s → 43,3 s), différence non fiable (expérience 1).

L'explication classique : la lecture est un processus automatique, plus rapide et plus entraîné que la dénomination des couleurs ; on ne peut pas s'empêcher de lire le mot, alors que la couleur de l'encre ne s'impose pas quand on lit.

Cette expérience reproduit les **deux** expériences de Stroop dans un même plan, sur ordinateur, avec des réponses au clavier et des temps de réaction mesurés essai par essai.

### Hypothèses

1. **Effet Stroop** : en dénomination de couleur, les temps de réaction sont plus longs pour les mots incongruents que pour les rectangles colorés (NCWd > NC).
2. **Effet Stroop inverse faible ou nul** : en lecture, les mots écrits dans une couleur incongruente sont lus presque aussi vite que les mots en noir (RCNd ≈ RCNb).
3. **Asymétrie** : l'interférence est nettement plus grande en dénomination de couleur qu'en lecture (interaction tâche × condition).

## 2. Méthode

### Plan expérimental

Plan intra-sujet 2 × 2 :

| | **Contrôle** (pas de conflit) | **Incongruent** (conflit mot / encre) |
|---|---|---|
| **Lire le mot** (répondre au mot) | mot en noir : <b>VERT</b> → VERT · *RCNb* | mot en couleur : <b style="color:#1f3fd1">VERT</b> → VERT · *RCNd* |
| **Couleur de l'encre** (répondre à l'encre) | rectangles colorés : <b style="color:#1f3fd1">■■■■</b> → BLEU · *NC* | mot en couleur : <b style="color:#1f3fd1">VERT</b> → BLEU · *NCWd* |

*(Les codes RCNb, RCNd, NC, NCWd sont ceux de Stroop. GitHub n'affiche pas les couleurs dans ce tableau.)*

Variable dépendante : temps de réaction (TR) des réponses justes, et taux d'erreurs.

### Stimuli

- **4 couleurs** parmi les 5 de Stroop : ROUGE `#d01c1c`, VERT `#11823b`, BLEU `#1f3fd1`, MARRON `#7a4519`. Le violet a été retiré pour garder 4 touches de réponse (deux doigts par main) ; comme Stroop, on évite le jaune, peu lisible sur fond blanc.
- Mots en capitales, gras, ~84 px, centrés sur fond blanc.
- Contrôle de la tâche couleur : `■■■■` (comme les carrés pleins de l'expérience 2 de Stroop).
- Incongruent : chaque mot apparaît autant de fois dans chacune des 3 autres couleurs, jamais dans sa propre couleur (même règle que Stroop).
- Ordre pseudo-aléatoire : deux essais consécutifs n'ont jamais la même bonne réponse, ni le même mot, ni la même encre (Stroop : « aucune couleur ne se succède à elle-même »).

### Procédure

1. Page d'information et consentement, puis 4 questions : âge, genre, français langue maternelle, daltonisme connu.
2. Réponse avec 4 touches : <kbd>D</kbd> rouge, <kbd>F</kbd> vert, <kbd>J</kbd> bleu, <kbd>K</kbd> marron (rappel affiché en bas de l'écran ; on peut aussi cliquer ou toucher les boutons, la modalité est enregistrée).
3. **4 blocs de 48 essais** (24 contrôle + 24 incongruents, mélangés), dans un ordre **ABBA contrebalancé** comme chez Stroop :
   - ordre A : lecture, couleur, couleur, lecture ;
   - ordre B : couleur, lecture, lecture, couleur (tiré au hasard pour chaque participant).
4. Avant le premier bloc de chaque tâche : consigne avec exemples, puis **8 essais d'entraînement** avec retour (✓ / bonne réponse).
5. Déroulement d'un essai : point de fixation `+` (500 ms) → stimulus jusqu'à la réponse (3 s maximum) → message seulement en cas d'erreur ou de lenteur → 400 ms de pause.
6. À la fin, le participant voit ses propres résultats et une explication de l'effet Stroop ; les données sont envoyées automatiquement (et téléchargeables en CSV).

Durée : environ 7 à 8 minutes, 192 essais de test.

### Différences avec Stroop (1935)

| | Stroop (1935) | Cette expérience |
|---|---|---|
| Réponse | orale | touche du clavier |
| Mesure | temps total pour une feuille de 100 items (chronomètre, 1/5 s) | TR de chaque essai (ms) |
| Présentation | feuilles imprimées, tâches en blocs | écran, conditions mélangées dans un bloc |
| Couleurs | 5 (rouge, bleu, vert, marron, violet) | 4 (sans le violet) |
| Participants | 70 et 100 étudiants | une dizaine de volontaires |

Le changement le plus important est la **réponse manuelle** : il faut traduire la couleur en une position de touche, ce qui ne passe pas par le nom de la couleur aussi directement que la parole. Les effets Stroop au clavier sont généralement plus petits qu'à l'oral, et l'interférence en lecture peut apparaître un peu, puisque la lecture n'a plus l'avantage d'une réponse verbale directe. On compare donc surtout la **direction** des effets et l'**asymétrie**, pas les pourcentages.

### Analyse (critères fixés avant la collecte)

- Participants exclus : expérience incomplète, moins de 80 % de réponses justes, daltonisme déclaré.
- Essais retirés : entraînement, erreurs, réponses > 3 s ou < 200 ms, puis TR à plus de 2,5 écarts-types de la moyenne du participant dans la cellule.
- Pour chaque participant : TR moyen dans chacune des 4 cellules.
- Tests t appariés (avec d<sub>z</sub> de Cohen et IC à 95 %, plus un test de Wilcoxon vu la petite taille de l'échantillon) pour chaque effet, test t apparié sur les scores d'interférence pour l'asymétrie, et ANOVA à mesures répétées 2 × 2.
- Analyse complémentaire : interférence au 1er et au 2e bloc de chaque tâche (effet de la pratique, cf. expérience 3 de Stroop).

## 3. Résultats

<!-- RESULTATS:DEBUT -->
*Résultats générés automatiquement par `analyse/analyse.py` le 04/12/2026.*

### Participants

28 personnes ont passé l'expérience ; **27 sont incluses** dans l'analyse (âge moyen 21,4 ans, de 19 à 23 ; 17 homme(s), 8 femme(s), 2 autre(s)). 27 ont le français pour langue maternelle. Ordre des blocs : 18 en ordre A, 9 en ordre B.

Exclusions : `P-M36A5Y` (daltonisme déclaré).

Sur 5184 essais de test des participants inclus, on a retiré 318 erreurs ou réponses trop lentes (6,1 %), 1 réponses < 200 ms et 129 valeurs extrêmes (> 2,5 écarts-types) ; 4736 essais sont analysés.

### Statistiques descriptives

| Tâche | Condition | Code Stroop | TR moyen (ms) | Écart-type | % de réponses justes |
|---|---|---|---:|---:|---:|
| Dénomination de la couleur | Contrôle | NC | 699 | 121 | 95,8 |
| Dénomination de la couleur | Incongruent | NCWd | 857 | 167 | 90,7 |
| Lecture du mot | Contrôle | RCNb | 636 | 102 | 94,5 |
| Lecture du mot | Incongruent | RCNd | 673 | 113 | 94,4 |

*Moyennes des moyennes individuelles (réponses justes uniquement).*

![Moyennes par participant](figures/fig1_moyennes_participants.png)

### Tests statistiques

- **Effet Stroop (dénomination de couleur)** : les mots incongruents ralentissent la réponse de **159 ms** en moyenne (+23 %), IC 95 % [122 ; 196], t(26) = 8,92, p < 0,001, d<sub>z</sub> = 1,72 (Wilcoxon : p < 0,001).
- **Effet Stroop inverse (lecture)** : la couleur de l'encre change le temps de lecture de **37 ms** (+6 %), IC 95 % [17 ; 57], t(26) = 3,75, p < 0,001, d<sub>z</sub> = 0,72 (Wilcoxon : p < 0,001).
- **Asymétrie (interaction tâche × condition)** : l'interférence est plus forte de **122 ms** en dénomination de couleur qu'en lecture, t(26) = 6,29, p < 0,001.

ANOVA à mesures répétées 2 (tâche) × 2 (condition) sur les TR moyens :

| Effet | F | ddl | p |
|---|---:|---|---|
| Tâche | 42,89 | (1, 26) | p < 0,001 |
| Condition | 85,52 | (1, 26) | p < 0,001 |
| Tâche × condition | 39,51 | (1, 26) | p < 0,001 |

![Interférence par participant](figures/fig2_interference.png)

![Distribution des temps de réaction](figures/fig3_distributions.png)

### Effet de la répétition (plan ABBA)

Interférence moyenne lors du 1er et du 2e bloc de chaque tâche :

| Tâche | 1er bloc | 2e bloc |
|---|---:|---:|
| Dénomination de la couleur | 166 ms | 156 ms |
| Lecture du mot | 38 ms | 37 ms |

### Comparaison avec Stroop (1935)

| | Stroop 1935 (réponse orale, 100 items) | Cette réplication (touche, par essai) |
|---|---|---|
| Interférence en dénomination de couleur (NCWd vs NC) | +74 % (63,3 s → 110,3 s), très fiable | +23 % (159 ms), p < 0,001 |
| Interférence en lecture (RCNd vs RCNb) | +5,6 % (41,0 s → 43,3 s), non fiable | +6 % (37 ms), p < 0,001 |

<!-- RESULTATS:FIN -->

## 4. Discussion

*À compléter une fois les données collectées.* Points à discuter :

- Les trois hypothèses sont-elles vérifiées ? L'interférence en dénomination de couleur est-elle présente chez (presque) tous les participants ?
- Ordre de grandeur des effets par rapport à Stroop (en gardant en tête le passage de l'oral au clavier).
- L'interférence diminue-t-elle avec la pratique (2e bloc) comme dans l'expérience 3 de Stroop ?
- Limites : petit échantillon de volontaires (souvent des étudiants), passation en ligne non contrôlée (écran, luminosité, distractions), précision du chronométrage dans un navigateur (de l'ordre de quelques ms, négligeable devant des effets de plusieurs dizaines de ms), 4 couleurs au lieu de 5.

## 5. Lancer l'expérience

### En ligne
Ouvrir **https://luigittgl.github.io/stroop-experience/** (ordinateur avec clavier conseillé).

### Sur n'importe quel ordinateur, sans rien installer
```bash
git clone https://github.com/luigittgl/stroop-experience.git
cd stroop-experience
```
puis ouvrir `index.html` dans un navigateur (double-clic). Aucune connexion ni installation n'est nécessaire ; à la fin, cliquer sur « Télécharger mes données (CSV) ».

Pour servir la page localement (optionnel) :
```bash
python3 -m http.server 8000     # puis http://localhost:8000
```

### Mettre le dépôt en ligne (GitHub Pages)
```bash
cd stroop-experience
git init                        # déjà fait si vous avez récupéré l'archive
git add .
git commit -m "Expérience Stroop"
git remote add origin https://github.com/luigittgl/stroop-experience.git
git branch -M main
git push -u origin main
```
Sur GitHub : **Settings → Pages → Source : Deploy from a branch → Branch : `main`, dossier `/ (root)` → Save**. Le site est en ligne au bout d'une minute environ. Pensez à remplacer `luigittgl` dans ce README.

## 6. Collecter et analyser les données

### Collecte automatique dans une Google Sheet (recommandé)
GitHub Pages ne peut héberger que des pages statiques : les données sont envoyées vers une Google Sheet via un petit script Google Apps Script.

1. Créer une Google Sheet vide, puis **Extensions → Apps Script**.
2. Coller le contenu de [`collecte/google_apps_script.gs`](collecte/google_apps_script.gs), enregistrer.
3. **Déployer → Nouveau déploiement → Application Web**, exécuter en tant que *Moi*, accès *Tout le monde*. Autoriser.
4. Copier l'URL (`https://script.google.com/macros/s/…/exec`) dans `js/config.js` :
   ```js
   DATA_ENDPOINT: "https://script.google.com/macros/s/…/exec",
   ```
5. `git commit -am "URL de collecte" && git push`.

Chaque participant ajoute ses 208 lignes (une par essai) à l'onglet `donnees`. Pour vérifier le déploiement, ouvrir l'URL dans le navigateur : elle doit afficher « Collecte Stroop : OK ».

### Sans Google Sheet
Laisser `DATA_ENDPOINT: ""`. À la fin, chaque participant télécharge son fichier `stroop_P-XXXXXX.csv` et vous l'envoie (renseigner `CONTACT_EMAIL` dans `js/config.js` pour afficher votre adresse).

### Analyse
Placer les CSV dans [`data/`](data/) (fichiers individuels et/ou export CSV de la Google Sheet : les doublons sont supprimés automatiquement), puis :

```bash
python3 -m venv .venv && source .venv/bin/activate    # optionnel
pip install -r analyse/requirements.txt
python analyse/analyse.py
```

Le script écrit les figures dans `figures/`, les tableaux dans `resultats/`, et **remplace la section « Résultats » de ce README**. Le notebook [`analyse/analyse.ipynb`](analyse/analyse.ipynb) déroule la même analyse étape par étape (`jupyter notebook analyse/analyse.ipynb`).

Pour tester la chaîne d'analyse avant d'avoir des participants (données **fictives**, à ne jamais mettre dans `data/`) :
```bash
python analyse/simuler_donnees.py
python analyse/analyse.py --data data_simulees --out /tmp/res --figures /tmp/fig --no-readme
```

### Format des données
Une ligne par essai. Colonnes principales :

| Colonne | Contenu |
|---|---|
| `participant_id` | identifiant anonyme aléatoire (`P-XXXXXX`) |
| `ordre` | `A` ou `B` (ordre des blocs) |
| `age`, `genre`, `francais_langue_maternelle`, `daltonisme` | questionnaire |
| `phase` | `entrainement` ou `test` |
| `bloc`, `repetition_tache`, `essai` | position (bloc 1–4 ; 1re ou 2e fois pour cette tâche ; n° d'essai) |
| `tache`, `condition`, `code_stroop` | `lecture`/`couleur`, `controle`/`incongruent`, RCNb/RCNd/NC/NCWd |
| `mot`, `encre` | stimulus (`NEUTRE` = ■■■■, `NOIR` = encre noire) |
| `reponse_correcte`, `reponse`, `correct` | bonne réponse, réponse donnée, 1/0 |
| `tr_ms`, `trop_lent` | temps de réaction en ms ; 1 si pas de réponse en 3 s |
| `modalite` | `clavier`, `souris` ou `tactile` |

## 7. Organisation du dépôt

```
stroop-experience/
├── index.html                  page de l'expérience (GitHub Pages)
├── css/style.css
├── js/
│   ├── config.js               paramètres (couleurs, touches, durées, URL de collecte)
│   ├── stimuli.js              construction des essais et des blocs
│   ├── data.js                 CSV, téléchargement, envoi
│   └── experiment.js           déroulement de l'expérience
├── collecte/google_apps_script.gs
├── data/                       données brutes des participants (CSV)
├── analyse/
│   ├── analyse.py              analyse complète (figures + résultats + README)
│   ├── analyse.ipynb           même analyse commentée
│   ├── simuler_donnees.py      données fictives pour tester l'analyse
│   └── requirements.txt
├── figures/                    figures générées
└── resultats/                  tableaux générés
```

## Référence

Stroop, J. R. (1935). Studies of interference in serial verbal reactions. *Journal of Experimental Psychology, 18*(6), 643–662. https://doi.org/10.1037/h0054651

## Licence

Code sous licence MIT (voir `LICENSE`). Les données anonymes de `data/` peuvent être réutilisées librement.
