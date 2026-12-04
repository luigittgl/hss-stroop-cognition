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
