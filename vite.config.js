import process from 'node:process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'english-pet-world';
const isUserOrOrganizationSite = repositoryName.endsWith('.github.io');
const base = isUserOrOrganizationSite ? '/' : `/${repositoryName}/`;

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : base,
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // Keep concurrent DOM initializations bounded on shared machines.
    maxWorkers: 2,
  },
}));
