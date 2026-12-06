import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Portal de Missões Indígenas",
    short_name: "Missões Indígenas",
    description: "Conheça, ore e apoie missionários entre os povos indígenas.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#022c22",
    theme_color: "#064e3b",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Atualizações", url: "/#atualizacoes" },
      { name: "Painel", url: "/dashboard" },
    ],
  };
}
