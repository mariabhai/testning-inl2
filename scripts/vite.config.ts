import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Lets a script use the files in lib/ outside Next.js. Next.js normally reads
// .env, and understands "@/" and "server-only", so the same is set up here.
process.loadEnvFile(".env");

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("..", import.meta.url)),
      "server-only": "next/dist/compiled/server-only/empty.js",
    },
  },
});
