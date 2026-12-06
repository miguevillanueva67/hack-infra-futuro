import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Permite abrir la app de desarrollo por el túnel público de Cloudflare (links que se abren en el celular).
  allowedDevOrigins: ["*.trycloudflare.com"],
  partialPrefetching: true,
  // Incluye las notas en Vercel para que la herramienta leer_notas pueda abrirlas.
  outputFileTracingIncludes: { "/api/mcp": ["./notas/*.md"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
