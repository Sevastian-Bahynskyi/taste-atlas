import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained HTML file: the page is hosted where it cannot fetch anything but Google Fonts.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { target: "es2022", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 4000 },
});
