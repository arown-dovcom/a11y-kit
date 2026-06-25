import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Modal } from "./Modal";
import "./Modal.css";

const meta: Meta<typeof Modal> = {
  title: "Composants/Modal",
  component: Modal,
  parameters: {
    // Run axe-core on every story via @storybook/addon-a11y.
    a11y: { test: "error" },
    docs: {
      description: {
        component:
          "Modal accessible suivant le pattern WAI-ARIA Dialog : focus trap, restitution du focus, fermeture clavier (Échap), aria-modal et titre lié.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir la fenêtre
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Confirmer la suppression">
        <p>
          Cette action est définitive. Le focus est piégé dans la fenêtre, la
          touche Échap la ferme, et le focus revient sur le bouton déclencheur.
        </p>
        <p>
          <button type="button" onClick={() => setOpen(false)}>
            Annuler
          </button>{" "}
          <button type="button" onClick={() => setOpen(false)}>
            Supprimer
          </button>
        </p>
      </Modal>
    </>
  );
}

export const Default: Story = {
  render: () => <Demo />,
};
