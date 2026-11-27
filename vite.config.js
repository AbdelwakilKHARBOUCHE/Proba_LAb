import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: process.cwd(),
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    entries: ["index.html"],
    include: ["react", "react-dom", "react-dom/client", "recharts", "lucide-react", "qrcode"],
    force: true
  }
});
