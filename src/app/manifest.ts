import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ARABIYA — Arabic Fusha Learning",
    short_name: "ARABIYA",
    description: "Belajar bahasa Arab Fusha melalui percakapan sehari-hari.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf6",
    theme_color: "#145b43",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ]
  };
}
