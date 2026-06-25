import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Combobox } from "./Combobox";
import "./Combobox.css";

const meta: Meta<typeof Combobox> = {
  title: "Composants/Combobox",
  component: Combobox,
  parameters: {
    a11y: { test: "error" },
    docs: {
      description: {
        component:
          "Combobox accessible (pattern WAI-ARIA, list autocomplete) : listbox, aria-activedescendant, navigation flèches / Enter / Échap, filtrage. Le focus DOM reste sur le champ.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Combobox>;

const REGIONS = [
  "Auvergne-Rhône-Alpes",
  "Bourgogne-Franche-Comté",
  "Bretagne",
  "Centre-Val de Loire",
  "Grand Est",
  "Hauts-de-France",
  "Île-de-France",
  "Normandie",
  "Nouvelle-Aquitaine",
  "Occitanie",
  "Pays de la Loire",
  "Provence-Alpes-Côte d'Azur",
];

function Demo() {
  const [selected, setSelected] = useState("");
  return (
    <div>
      <Combobox
        label="Région"
        options={REGIONS}
        placeholder="Commence à taper…"
        onChange={setSelected}
      />
      <p style={{ fontSize: 14, color: "#475569", marginTop: 12 }}>
        Sélection : {selected || "—"}
      </p>
    </div>
  );
}

export const Default: Story = {
  render: () => <Demo />,
};
