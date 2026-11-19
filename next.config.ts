import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera una carpeta .next/standalone con solo lo necesario para correr
  // en producción. Se usa en el Dockerfile para una imagen pequeña.
  output: "standalone",
  // Conecta Tailwind CSS v4 con Turbopack (no hay postcss.config en este proyecto).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Los sprites/artwork de los Pokémon vienen de este dominio.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/PokeAPI/sprites/**",
      },
    ],
  },
};

export default nextConfig;
