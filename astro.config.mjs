import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://qadan.co',
  integrations: [
    tailwind({ applyBaseStyles: false }),
    mdx(),
    sitemap({
      // GitHub Pages serves these forwarding pages as HTML. List the destinations only.
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '');
        return !path.startsWith('/build/') && !['/build', '/design', '/work/chatobd2'].includes(path);
      },
      changefreq: 'monthly',
      priority: 0.8,
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-high-contrast',
      wrap: true,
    },
  },
});
