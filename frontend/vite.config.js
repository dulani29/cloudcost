import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Puts the CSS inside index.html (no render-blocking request) and preloads the first fonts.
const fasterFirstPaint = () => ({
  name: "faster-first-paint",
  enforce: "post",
  generateBundle(_options, bundle) {
    const html = bundle["index.html"];
    const files = Object.keys(bundle);
    for (const file of files.filter(f => f.endsWith(".css"))) {
      const tag = new RegExp(`<link[^>]*href="/${file}"[^>]*>`);
      if (!tag.test(html.source)) continue;
      html.source = html.source.replace(tag, () => `<style>${bundle[file].source}</style>`);
      delete bundle[file];
    }
    const fonts = files.filter(f => /(dm-sans-latin-(400|700)|space-grotesk-latin-700)-normal-.*\.woff2$/.test(f));
    const preload = fonts.map(f => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join("");
    html.source = html.source.replace("</head>", () => `${preload}</head>`);
  }
});

export default defineConfig({
  plugins: [react(), fasterFirstPaint()],
  build: { sourcemap: true },
  server: { port: 5173 }
});
