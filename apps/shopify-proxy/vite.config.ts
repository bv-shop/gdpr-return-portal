import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePluginFonts } from "vite-plugin-fonts";

// https://vitejs.dev/config/
export default defineConfig({
  // server: {
  //   port: 5100, // Change this to the desired port number
  // },
  plugins: [
    react(),
    VitePluginFonts({
      custom: {
        injectTo: "body",
        families: [
          {
            name: "Gotham",
            src: path.resolve(
              __dirname,
              "src/assets/fonts/Gotham-*.otf"
            ),
          },
          {
            name: "Arial",
            src: path.resolve(
              __dirname,
              "src/assets/fonts/Arial*.ttf"
            ),
          }
        ],
      },
    }),
  ],
  define: {
    global: {},
  },
  resolve: {
    alias: {
      "./runtimeConfig": "./runtimeConfig.browser",
    },
  },
});
