import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aster Medical Clinic",
    short_name: "Aster",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f3ee",
    theme_color: "#0b1f2a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
