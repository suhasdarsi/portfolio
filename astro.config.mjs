// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

import { framesPlugin } from './src/notes/frames.mjs';
import { wikilinkRoutesPlugin } from './src/notes/wikilinks.mjs';
import { obsidianSyntaxPlugin } from './src/notes/obsidian.mjs';
import { mermaidDiagramsPlugin } from './src/notes/diagrams.mjs';
import { printablesPlugin } from './src/printables/catalog.mjs';
import { isIndexed, site } from './src/site/site';

// https://astro.build/config
export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'never',
  // Emit /notes/x.html (not /notes/x/index.html) so Cloudflare serves /notes/x with a 200
  // instead of 307-redirecting to /notes/x/, which conflicts with canonical + sitemap URLs.
  build: { format: 'file' },
  compressHTML: true,
  integrations: [sitemap({ filter: (page) => isIndexed(new URL(page).pathname) })],
  markdown: {
    // Code is one colour, on the site's own ground. Blood, which builds the published site, does the same.
    syntaxHighlight: false,
    processor: satteri({
      features: { wikilinks: true },
      mdastPlugins: [obsidianSyntaxPlugin(), wikilinkRoutesPlugin(), mermaidDiagramsPlugin(), printablesPlugin()],
      hastPlugins: [framesPlugin()],
    }),
  },
});
