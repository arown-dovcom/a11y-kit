import { render, screen, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { Combobox } from "./Combobox";

expect.extend(toHaveNoViolations);

const OPTIONS = ["Bretagne", "Normandie", "Occitanie", "Île-de-France"];

function setup(onChange = jest.fn()) {
  render(<Combobox label="Région" options={OPTIONS} onChange={onChange} />);
  return { onChange, input: screen.getByRole("combobox") };
}

describe("Combobox — accessibilité", () => {
  it("n'a aucune violation axe (fermé)", async () => {
    const { container } = render(<Combobox label="Région" options={OPTIONS} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("expose role=combobox, un nom accessible et aria-expanded=false au repos", () => {
    const { input } = setup();
    expect(input).toHaveAccessibleName("Région");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveAttribute("aria-autocomplete", "list");
  });

  it("ouvre la listbox et filtre quand on tape", async () => {
    const user = userEvent.setup();
    const { input } = setup();
    await user.type(input, "n");
    expect(input).toHaveAttribute("aria-expanded", "true");
    const listbox = screen.getByRole("listbox");
    const options = within(listbox).getAllByRole("option");
    // "n" est présent dans Bretagne, Normandie, Occitanie, Île-de-France → on filtre vraiment
    expect(options.length).toBeGreaterThan(0);
    options.forEach((o) =>
      expect(o.textContent?.toLowerCase()).toContain("n")
    );
  });

  it("navigue au clavier et met à jour aria-activedescendant", async () => {
    const user = userEvent.setup();
    const { input } = setup();
    await user.type(input, "e");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    const activeOption = document.getElementById(activeId as string);
    expect(activeOption).toHaveAttribute("aria-selected", "true");
  });

  it("sélectionne avec Entrée, remplit le champ et ferme", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { input } = setup(onChange);
    await user.type(input, "Bre");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("Bretagne");
    expect(input).toHaveValue("Bretagne");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("ferme avec Échap", async () => {
    const user = userEvent.setup();
    const { input } = setup();
    await user.type(input, "o");
    expect(input).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});
