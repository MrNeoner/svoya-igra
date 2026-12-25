import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

function classicFileProtocolPlugin(): Plugin {
  return {
    name: 'classic-file-protocol',
    closeBundle() {
      const htmlPath = path.resolve(__dirname, 'portable', 'index.html');
      if (!fs.existsSync(htmlPath)) return;

      const html = fs.readFileSync(htmlPath, 'utf8');
      const openTag = '<script type="module">';
      const startIdx = html.indexOf(openTag);
      if (startIdx === -1) return;

      const codeStart = startIdx + openTag.length;
      const endTag = '</script>';
      const endIdx = html.indexOf(endTag, codeStart);
      if (endIdx === -1) return;

      const jsCode = html.slice(codeStart, endIdx);
      if (jsCode.trim().length < 1000) return;

      // Remove original module script from <head> without String.replace ($-safe)
      const withoutHeadScript =
        html.slice(0, startIdx) + html.slice(endIdx + endTag.length);

      const bodyClose = '</body>';
      const bodyIdx = withoutHeadScript.lastIndexOf(bodyClose);
      if (bodyIdx === -1) return;

      const finalHtml =
        withoutHeadScript.slice(0, bodyIdx) +
        '    <script>(function(){\n' +
        jsCode +
        '\n})();</script>\n  ' +
        withoutHeadScript.slice(bodyIdx);

      fs.writeFileSync(htmlPath, finalHtml, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    viteSingleFile({
      removeViteModuleLoader: true,
    }),
    classicFileProtocolPlugin(),
  ],
  build: {
    outDir: 'portable',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    reportCompressedSize: true,
  },
});
