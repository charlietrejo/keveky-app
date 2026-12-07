import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Keveky App",
    short_name: "Keveky",
    description:
      "Guarda las películas que te recomiendan, marca las que ya viste y deja que Keveky elija una al azar.",
    start_url: "/por-ver",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#14181c",
    theme_color: "#14181c",
    lang: "es",
    dir: "ltr",
    categories: ["entertainment", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
