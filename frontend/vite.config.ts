import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [react(), tailwindcss()],
    server: {
    host: true,
    port: 5173,
    allowedHosts: true, 
  }
});
