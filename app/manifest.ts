import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Oriente Sin Cuentos", short_name: "Oriente", lang: "es-CO", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#c4471a", icons: [{ src: "/marca/logo-osc.png", sizes: "146x146", type: "image/png" }] };
}
