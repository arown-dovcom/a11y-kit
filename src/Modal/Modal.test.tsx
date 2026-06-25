import React, { useState } from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { Modal } from "./Modal";

expect.extend(toHaveNoViolations);

/** Harness with a real trigger so we can assert focus restoration. */
function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Titre de la fenêtre">
        <p>Contenu de la fenêtre.</p>
        <button type="button">Action</button>
      </Modal>
    </div>
  );
}

describe("Modal — accessibilité", () => {
  it("n'a aucune violation axe lorsqu'elle est ouverte", async () => {
    const { container } = render(
      <Modal isOpen onClose={() => {}} title="Titre">
        <p>Contenu</p>
        <button type="button">Action</button>
      </Modal>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("expose role=dialog, aria-modal et un titre lié", () => {
    render(
      <Modal isOpen onClose={() => {}} title="Titre de la fenêtre">
        <p>Contenu</p>
      </Modal>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    // Le dialog est nommé par son titre (aria-labelledby → h2).
    expect(dialog).toHaveAccessibleName("Titre de la fenêtre");
  });

  it("ne rend rien lorsqu'elle est fermée", () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Titre">
        <p>Contenu</p>
      </Modal>
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("ferme avec la touche Échap", () => {
    const onClose = jest.fn();
    render(
      <Modal isOpen onClose={onClose} title="Titre">
        <p>Contenu</p>
      </Modal>
    );
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("déplace le focus dans la fenêtre à l'ouverture, puis le restitue au déclencheur à la fermeture", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const trigger = screen.getByRole("button", { name: "Ouvrir" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog");
    // Le focus est entré dans la fenêtre.
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Fermeture via Échap → le focus revient sur le déclencheur.
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(document.activeElement).toBe(trigger);
  });

  it("ferme au clic sur l'arrière-plan mais pas au clic dans la fenêtre", () => {
    const onClose = jest.fn();
    render(
      <Modal isOpen onClose={onClose} title="Titre">
        <p>Contenu</p>
      </Modal>
    );
    const overlay = screen.getByTestId("a11y-modal-overlay");
    const dialog = screen.getByRole("dialog");

    fireEvent.mouseDown(within(dialog).getByText("Contenu"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseDown(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
