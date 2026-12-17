import localFont from "next/font/local";
import Nav from "@/components/Nav";
import BoutonImmersif from "@/components/BoutonImmersif";
import config from "@/config";
import "./globals.css";

// Polices Google (sous-ensemble latin) copiées dans app/fonts : next/font/google échouait au build sur Vercel.
// Big Shoulders Display a été fusionnée dans Big Shoulders : l'axe opsz donne la coupe Display aux grandes tailles.
const titre = localFont({ src: "./fonts/big-shoulders.woff2", weight: "100 900", variable: "--font-titre", display: "swap" });
const texte = localFont({
  src: [
    { path: "./fonts/plex-sans-400.woff2", weight: "400" },
    { path: "./fonts/plex-sans-600.woff2", weight: "600" },
  ],
  variable: "--font-texte",
  display: "swap",
});
const mono = localFont({
  src: [
    { path: "./fonts/plex-mono-400.woff2", weight: "400" },
    { path: "./fonts/plex-mono-500.woff2", weight: "500" },
  ],
  variable: "--font-mono",
  display: "swap",
});

const titreSite = "Maël Cheron, développeur web junior et technicien informatique";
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
        <BoutonImmersif />
      </body>
    </html>
  );
}
