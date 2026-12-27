import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the build works on GitHub Pages and in any folder
  base: './',
  test: { environment: 'jsdom', include: ['tests/**/*.test.js'], setupFiles: ['tests/setup.js'] },
});
