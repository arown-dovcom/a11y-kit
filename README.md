# a11y-kit

Des composants React **accessibles, testés et documentés**. Chaque composant prouve sa conformité avec `jest-axe` — il ne la promet pas.

> Ce dépôt est une démonstration : un design system accessible se construit composant par composant, et se vérifie par des tests. Si un test échoue quand on casse l'accessibilité, c'est qu'elle est vraiment là.

## Composants

| Composant | État | Pattern | Tests |
|---|---|---|---|
| `Modal` | ✅ | [WAI-ARIA Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | 6/6 ✓ (dont axe-core) |
| `Combobox` | ✅ | [WAI-ARIA Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | 6/6 ✓ (dont axe-core) |
| `Button` | ⏳ à venir | — | — |
| `Input` | ⏳ à venir | — | — |
| `Tooltip` | ⏳ à venir | — | — |
| `SkipLink` | ⏳ à venir | — | — |

## Démarrage

```bash
npm install
npm test        # lance Jest + jest-axe
```

## Utilisation

```tsx
import { Modal } from "./src/Modal/Modal";
import "./src/Modal/Modal.css";

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Ouvrir</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Confirmer">
        <p>Contenu de la fenêtre.</p>
      </Modal>
    </>
  );
}
```

## Ce qui rend ce kit différent

- **Un score d'accessibilité prouvé** : chaque composant a un test `jest-axe` qui échoue si l'accessibilité régresse.
- **Le comportement clavier est testé**, pas seulement le rendu : focus trap, restitution du focus, fermeture par Échap.
- **Les choix ARIA sont documentés** dans [`ACCESSIBILITY.md`](./ACCESSIBILITY.md).

## Stack

React 18 · TypeScript · Jest + jest-axe · (Storybook + `@storybook/addon-a11y` pour la démo visuelle)

## Licence

MIT
