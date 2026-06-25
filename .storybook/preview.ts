import type { Preview } from "@storybook/react";

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    // Make accessibility violations fail loudly in the a11y addon panel.
    a11y: { test: "error" },
  },
};

export default preview;
