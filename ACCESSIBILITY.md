# Notes d'accessibilité

Ce document explique **pourquoi** chaque composant est construit comme il l'est. C'est la partie qui distingue un composant « joli » d'un composant réellement accessible.

---

## Modal — pattern WAI-ARIA Dialog (Modal)

Référence : [APG — Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Sémantique
- `role="dialog"` + `aria-modal="true"` : annonce une fenêtre modale au lecteur d'écran et signale que le contenu derrière est inerte.
- `aria-labelledby` pointe vers le `<h2>` du titre : la fenêtre a un **nom accessible** sans `aria-label` redondant. L'`id` est généré avec `useId()` pour éviter toute collision quand plusieurs modales coexistent.
- Le bouton de fermeture porte `aria-label="Fermer la fenêtre"` ; le `×` visuel est `aria-hidden` pour ne pas être lu « multiplié ».

### Gestion du focus (le cœur du sujet)
- **À l'ouverture**, le focus est déplacé sur le premier élément focusable de la fenêtre (ou la fenêtre elle-même si elle n'en contient aucun). Sans ça, l'utilisateur clavier reste « coincé » derrière la modale.
- **Focus trap** : `Tab` depuis le dernier élément refocalise le premier ; `Shift+Tab` depuis le premier refocalise le dernier. Le focus ne peut pas s'échapper vers la page derrière.
- **À la fermeture**, le focus est **restitué à l'élément déclencheur** (mémorisé à l'ouverture via `document.activeElement`). C'est l'erreur la plus fréquente des modales maison : le focus repart en haut de page.

### Clavier
- `Échap` ferme la fenêtre (`stopPropagation` pour ne pas déclencher d'autres handlers Échap parents).

### Visuel
- Indicateur de focus visible (`:focus-visible`, outline 3px) — **jamais supprimé**. La suppression de l'outline est une régression d'accessibilité classique.
- Le contraste des couleurs par défaut vise WCAG 2.2 AA (à revalider si tu changes la palette).

### Hors périmètre (assumé)
- L'inertie réelle de l'arrière-plan (`inert` sur le reste du DOM) n'est pas gérée ici pour rester sans dépendance ; `aria-modal` couvre les lecteurs d'écran modernes. À ajouter pour une robustesse maximale sur navigateurs anciens.

### Tests qui le prouvent (`Modal.test.tsx`)
1. Aucune violation `axe-core` quand la fenêtre est ouverte.
2. `role=dialog`, `aria-modal`, et nom accessible lié au titre.
3. Ne rend rien quand elle est fermée.
4. `Échap` déclenche la fermeture.
5. Le focus entre dans la fenêtre à l'ouverture **et revient au déclencheur** à la fermeture.
6. Clic sur l'arrière-plan = fermeture ; clic dans la fenêtre = pas de fermeture.

---

## Combobox — pattern WAI-ARIA Combobox (list autocomplete)

Référence : [APG — Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

### Sémantique
- Le champ porte `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` (qui suit l'état réel d'ouverture), et `aria-controls` pointant vers la listbox.
- Le nom accessible vient du `<label htmlFor>` — pas d'`aria-label` redondant.
- La popup est une `role="listbox"` d'éléments `role="option"`, avec `aria-selected` sur l'option active.

### Le point clé : le focus ne bouge pas
- **Le focus DOM reste sur le champ** en permanence. L'option « active » est indiquée par `aria-activedescendant` qui pointe vers son `id`. C'est LA subtilité du pattern combobox que la plupart des implémentations maison ratent — elles déplacent le focus dans la liste, ce qui casse la saisie et la restitution vocale.

### Clavier
- `Flèche bas` / `Flèche haut` : ouvrent la liste et déplacent l'option active (avec bornage aux extrémités).
- `Entrée` : sélectionne l'option active, remplit le champ, ferme la liste.
- `Échap` : ferme la liste sans rien sélectionner.
- La saisie filtre les options en direct et ré-ouvre la liste.

### Visuel
- L'option active n'est **pas signalée par la couleur seule** : fond contrasté + texte inversé. Repérable même en cas de daltonisme.
- Indicateur de focus visible sur le champ (`:focus-visible`), jamais supprimé.
- Sélection à la souris via `onMouseDown` + `preventDefault` : le clic sélectionne **sans** voler le focus du champ (cohérent avec le pattern).

### Tests qui le prouvent (`Combobox.test.tsx`)
1. Aucune violation `axe-core` (état fermé).
2. `role=combobox`, nom accessible, `aria-expanded=false` et `aria-autocomplete=list` au repos.
3. La saisie ouvre la listbox et filtre réellement les options.
4. La navigation clavier met à jour `aria-activedescendant` (et l'option pointée a `aria-selected=true`).
5. `Entrée` sélectionne, remplit le champ, ferme la liste.
6. `Échap` ferme la liste.
