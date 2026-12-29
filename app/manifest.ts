import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pas à pas",
    short_name: "Pas à pas",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#efe8eb",
    theme_color: "#efe8eb",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
