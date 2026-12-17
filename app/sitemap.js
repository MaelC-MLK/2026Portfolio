import config from "@/config";

export default function sitemap() {
  return ["", "/projets", "/immersif", "/bonus"].map((chemin) => ({ url: `${config.domaine}${chemin}`, lastModified: new Date() }));
}
