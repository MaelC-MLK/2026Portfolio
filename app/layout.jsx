import { Big_Shoulders, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import config from "@/config";
import "./globals.css";

// Big Shoulders Display a été fusionnée dans Big Shoulders : l'axe opsz donne la coupe Display aux grandes tailles.
const titre = Big_Shoulders({ subsets: ["latin"], axes: ["opsz"], variable: "--font-titre", display: "swap", adjustFontFallback: false });
const texte = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-texte", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

const titreSite = "Maël Cheron, technicien informatique et développeur web";
const description =
  "Portfolio de Maël Cheron, Développeur web junior & technicien informatique en Dordogne. Support, parc informatique, Dev Web, VibeCode.";

export const metadata = {
  metadataBase: new URL(config.domaine),
  title: { default: titreSite, template: "%s | Maël Cheron" },
  description,
  icons: { icon: "/favicon.svg" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/",
    siteName: "Maël Cheron",
    title: titreSite,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: titreSite }],
  },
  twitter: { card: "summary_large_image", title: titreSite, description, images: ["/og.png"] },
};

export const viewport = { themeColor: "#05071A" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable} ${mono.variable}`}>
      <body>
        <a href="#contenu" className="evitement">Aller au contenu</a>
        <Nav />
        <main id="contenu">{children}</main>
      </body>
    </html>
  );
}
