import React from "react";
import type { Preview } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import "../src/App.scss";

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="gpc-returns-app">
        <style>
          {`
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-Black.otf)
                format("opentype");
              font-weight: 900;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-BlackItalic.otf)
                format("opentype");
              font-weight: 900;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-Bold.otf)
                format("opentype");
              font-weight: 700;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-BoldItalic.otf)
                format("opentype");
              font-weight: 700;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-Medium.otf)
                format("opentype");
              font-weight: 500;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-MediumItalic.otf)
                format("opentype");
              font-weight: 500;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-Thin.otf)
                format("opentype");
              font-weight: 100;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-ThinItalic.otf)
                format("opentype");
              font-weight: 100;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-Ultra.otf)
                format("opentype");
              font-weight: 400;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-UltraItalic.otf)
                format("opentype");
              font-weight: 400;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-XLight.otf)
                format("opentype");
              font-weight: 300;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Gotham;
              src: url(fonts/Gotham-XLightItalic.otf)
                format("opentype");
              font-weight: 300;
              font-style: italic;
              font-display: auto;
            }
            @font-face {
              font-family: Arial;
              src: url(fonts/Arial-Bold.ttf)
                format("truetype");
              font-weight: 700;
              font-style: normal;
              font-display: auto;
            }
            @font-face {
              font-family: Arial;
              src: url(fonts/Arial.ttf)
                format("truetype");
              font-weight: 400;
              font-style: normal;
              font-display: auto;
            }
          `}
        </style>
        <MemoryRouter initialEntries={["/"]}>
          <Story />
        </MemoryRouter>
      </div>
    ),
  ],
};

export default preview;
