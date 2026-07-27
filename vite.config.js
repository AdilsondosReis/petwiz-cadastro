import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.N8N_API_BASE_URL ||
    "https://tourmalinic-supportlessly-cletus.ngrok-free.dev/webhook/petwiz";

  return {
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": {
          target,
          changeOrigin: true,
          secure: true,
          headers: {
            "ngrok-skip-browser-warning": "true",
            Accept: "application/json"
          },
          rewrite: (path) => path.replace(/^\/api/, "")
        }
      }
    }
  };
});
