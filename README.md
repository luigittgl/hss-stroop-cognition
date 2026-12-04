# L'effet Stroop (1935)

**Lien de l'expérience : https://luigittgl.github.io/hss-stroop-cognition/**

Stroop, J. R. (1935). Studies of interference in serial verbal reactions. *Journal of Experimental Psychology, 18*(6), 643–662. https://doi.org/10.1037/h0054651

## 1. But de l'expérience

Stroop (1935, voir biblio) a montré une asymétrie frappante entre deux activités pourtant très proches :

- **nommer la couleur de l'encre** d'un mot de couleur écrit dans une autre couleur prend beaucoup plus de temps que nommer la couleur de simples carrés (+74 %) ;
- **lire le mot** est à peine ralenti quand l'encre est d'une autre couleur que quand il est imprimé en noir (+5,6 %).

Cette expérience reproduit les deux expériences de Stroop.

## 2. Méthode

### Plan et stimuli (choix personnels)

Plan intra-sujet 2 par 2 :

| | **Contrôle** (pas de conflit) | **Incongruent** (conflit mot / encre) |
|---|---|---|
| Lire le mot | mot en noir *RCNb* | mot en couleur *RCNd* |
| Couleur de l'encre | rectangles colorés *NC* | mot en couleur *NCWd* |

Variable : temps de réaction (TR) des réponses justes, et taux d'erreurs.

Les stimuli sont :
- 4 couleurs parmi les 5 de Stroop (rouge, vert, bleu et marron). Le violet a été retiré pour garder 4 touches de réponse.
- Mots en capitales, gras, centrés sur fond blanc.
- Contrôle de la tâche couleur : carrés pleins (comme dans le papier initial)
- Incongruent : chaque mot apparaît autant de fois dans chacune des 3 autres couleurs, jamais dans sa couleur (idem)

### Procédure (site généré par le LLM Claude Code avec le papier de Stroop)

1. Page d'information, âge, genre, français langue maternelle, daltonisme connu.
2. Réponse avec 4 touches (D, F, J, K).
3. 4 blocs de 48 essais (24 contrôle et 24 incongruents), dans l'ordre A-B-B-A :
   - ordre A : lecture, couleur, couleur, lecture ;
   - ordre B : couleur, lecture, lecture, couleur (tiré au hasard).
4. Avant le premier bloc de chaque tâche : consigne avec exemples, et 8 essais d'entraînement
5. Déroulement d'un essai : point de fixation (500 ms) → stimulus jusqu'à la réponse (3 s maximum) → message seulement en cas d'erreur ou de lenteur → 400 ms de pause.
6. À la fin, le participant voit ses propres résultats et une explication de l'effet Stroop ; les données sont envoyées automatiquement (et téléchargeables en CSV).

Le changement le plus important avec Stroop est la réponse manuelle : il faut traduire la couleur en une position de touche. Cela risque de changer les "baselines" de l'expérience.

## 3. Résultats et analyse

28 personnes ont passé l'expérience :
* 27 sont incluses (1 non français et daltonien) 
* âge moyen 21,4 ans, de 19 à 23 ; 17 hommes, 8 femmes, 2 non-spécifié.

Sur 5184 essais de test des participants inclus, on retire automatiquement lors de l'export CSV (codé par LLM) :
* 318 erreurs ou réponses trop lentes
* 1 réponse < 200 ms
* 129 valeurs extrêmes (> 2,5 écarts-types)
Il reste 4736 essais pour l'analyse.

### Statistiques descriptives

| Tâche | Condition | Code Stroop | TR moyen (ms) | Écart-type | % de réponses justes |
|---|---|---|---:|---:|---:|
| Dénomination de la couleur | Contrôle | NC | 699 | 121 | 95,8 |
| Dénomination de la couleur | Incongruent | NCWd | 857 | 167 | 90,7 |
| Lecture du mot | Contrôle | RCNb | 636 | 102 | 94,5 |
| Lecture du mot | Incongruent | RCNd | 673 | 113 | 94,4 |

![Moyennes par participant](figures/fig1_moyennes_participants.png)

### Tests statistiques

- **Effet Stroop (dénomination de couleur)** : les mots incongruents ralentissent la réponse de **159 ms** en moyenne (+23 %), $p < 0,001$
- **Effet Stroop inverse (lecture)** : la couleur de l'encre change le temps de lecture de **37 ms** (+6 %), $p < 0,001$
- **Asymétrie (interaction tâche × condition)** : l'interférence est plus forte de **122 ms** en dénomination de couleur qu'en lecture, $p < 0,001$.

ANOVA sur les temps de réaction moyens :

| Effet | F | ddl | p |
|---|---:|---|---|
| Tâche | 42,89 | (1, 26) | $p < 0,001$ |
| Condition | 85,52 | (1, 26) | $p < 0,001$ |
| Tâche × condition | 39,51 | (1, 26) | $p < 0,001$ |

![Interférence par participant](figures/fig2_interference.png)

![Distribution des temps de réaction](figures/fig3_distributions.png)

### Effet de la répétition (plan ABBA)

Interférence moyenne lors du 1er et du 2e bloc de chaque tâche :

| Tâche | 1er bloc | 2e bloc |
|---|---:|---:|
| Dénomination de la couleur | 166 ms | 156 ms |
| Lecture du mot | 38 ms | 37 ms |

### Comparaison avec Stroop (1935)

| | Stroop | Expérience |
|---|---|---|
| Interférence en dénomination de couleur (NCWd vs NC) | +74 %, très fiable | +23 %, $p < 0,001$ |
| Interférence en lecture (RCNd vs RCNb) | +5,6 %, non fiable | +6 %, $p < 0,001$ |

## 4. Discussion sur les résultats

On retrouve **l'asymétrie de Stroop**.
* Ignorer le mot pour nommer l'encre coûte 159 ms, alors qu'ignorer l'encre pour lire le mot ne coûte que 37 ms ; et l'interaction tâche × condition est forte (Fisher = $39,5$ avec $p < 0,001$).
* La lecture est plus automatique que la dénomination de couleur. Elle est plus rapide en l'absence de conflit (636 contre 699 ms), ce qui est compatible avec l'idée que, dans un essai incongruent, l'information du mot est disponible avant celle de la couleur et peut donc la perturber, contrairement à l'inverse.
* L'effet est présent chez les 27 participants (fig. 2), de 36 à 347 ms selon les personnes.
Il ne s'estompe pas avec la répétition (166 puis 156 ms ; 38 puis 37 ms pour la lecture).
* ABBA a joué son rôle de contrôle.
* Il n'y a pas de compromis vitesse-précision. Les incongruents sont à la fois plus lents et moins bien réussis (90,7 % contre 95,8 % de réponses justes). En lecture, la précision ne change pas (94,4 % contre 94,5 %), donc le ralentissement de 37 ms n'est pas le prix d'une plus grande prudence.

Par contre :
* L'interférence  est trois fois plus faible en pourcentage (+23 % contre +74 %). Cela peut s'expliquer avec la réponse manuelle et non vocale. Aussi, Stroop mesurait le temps pour lire à voix haute une liste de 100 items, ici chaque essai est isolé et les incongruents sont mélangés à 50 % d'essais contrôle dans chaque bloc.
* L'interférence en lecture est fiable ici, pas dans le papier Stroop. En relatif, elle est identique (+6 % contre +5,6 %), mais ici $p < 0,001$. Une hypothèse est que 27 participants avec 48 essais par cellule détectent un effet de 37 ms, ce qu'une liste unique par personne détecte mal.
* L'échantillon est étroit : 27 étudiants de 19 à 23 ans, dont 17 hommes, donc peu diversifié.

En conclusion, l'expérience reproduit la conclusion de Stroop : l'interférence est nettement plus forte quand il faut nommer la couleur d'encre que quand il faut lire le mot. En revanche, avec une réponse par touches, l'effet de dénomination est plus faible que chez Stroop et l'effet en lecture devient mesurable. Pour aller plus loin, il faudrait comparer réponses vocale et manuelle sur les mêmes stimuli et reproduire l'expérience sur un échantillon plus diversifié.

## 5. Lancer l'expérience pour un correcteur / testeur

```bash
git clone https://github.com/luigittgl/hss-stroop-cognition.git
cd stroop-experience
```
puis ouvrir `index.html` dans un navigateur (double-clic). Aucune connexion ni installation n'est nécessaire ; à la fin, télécharger les données au format CSV :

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