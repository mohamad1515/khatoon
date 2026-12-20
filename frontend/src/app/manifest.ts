import type { MetadataRoute } from "next";
import { siteDescription, siteName } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteName} | طعم خوبِ خانه`,
    short_name: siteName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#f6f2e9",
    theme_color: "#405b43",
    lang: "fa",
    dir: "rtl",
  };
}
