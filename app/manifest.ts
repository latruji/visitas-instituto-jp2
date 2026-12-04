import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Registro de Visitas - Instituto JP2",
    short_name: "Visitas JP2",
    description: "Registro de ingreso y salida de visitas",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#16324F",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
