import config from "@/config";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${config.domaine}/sitemap.xml`,
  };
}
