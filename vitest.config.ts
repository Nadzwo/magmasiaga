import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts because that one sets root: 'client' for the
// app build — tests live at the project root (./tests, ./shared, ./server).
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
