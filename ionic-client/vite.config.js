import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths so the built app works inside the Capacitor APK.
  base: './',
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
});
