// Images de la pellicule, dessinées au canvas. Chaque type est un plan du film :
// carton de chapitre, intertitre, réplique, générique de rôle, archive datée, affiche, amorce, fin.
export const W = 768;
export const H = 480;
const M = 48; // marge intérieure

const C = {
  nuit: "#05071A",
  bleu: "#001DFD",
  jaune: "#F9EB0C",
  papier: "#EDEAE0",
  gris: "rgba(237,234,224,0.62)",
};

function hasard(graine) {
  let s = graine % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

let motifGrain = null;
function grain(g) {
  if (!motifGrain) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    const img = x.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    motifGrain = c;
  }
  g.save();
  g.globalAlpha = 0.07;
  g.globalCompositeOperation = "overlay";
  g.fillStyle = g.createPattern(motifGrain, "repeat");
  g.fillRect(0, 0, W, H);
  g.restore();
}

// Finition commune : grain, rayures, fuite de lumière, vignette
function finition(g, graine, fuite = true) {
  const r = hasard(graine * 97 + 13);
  grain(g);
  g.save();
  g.strokeStyle = "rgba(237,234,224,0.07)";
  g.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const x = r() * W;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + (r() - 0.5) * 12, H);
    g.stroke();
  }
  if (fuite && r() > 0.45) {
    const cx = r() > 0.5 ? W : 0;
    const d = g.createRadialGradient(cx, r() * H, 0, cx, r() * H, W * 0.6);
    d.addColorStop(0, "rgba(249,235,12,0.16)");
    d.addColorStop(1, "rgba(249,235,12,0)");
    g.globalCompositeOperation = "screen";
    g.fillStyle = d;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
  }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.6)");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  g.restore();
}

function fond(g, haut, bas) {
  const d = g.createLinearGradient(0, 0, W * 0.4, H);
  d.addColorStop(0, haut);
  d.addColorStop(1, bas);
  g.fillStyle = d;
  g.fillRect(0, 0, W, H);
}

function lueur(g, x, y, rayon, couleur) {
  const d = g.createRadialGradient(x, y, 0, x, y, rayon);
  d.addColorStop(0, couleur);
  d.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = d;
  g.fillRect(0, 0, W, H);
}

function ajuste(g, texte, poids, police, max, depart, min = 22) {
  let t = depart;
  g.font = `${poids} ${t}px ${police}`;
  while (g.measureText(texte).width > max && t > min) {
    t -= 2;
    g.font = `${poids} ${t}px ${police}`;
  }
  return t;
}

function lignes(g, texte, max) {
  const out = [];
  let l = "";
  for (const m of texte.split(" ")) {
    const t = l ? `${l} ${m}` : m;
    if (g.measureText(t).width > max && l) {
      out.push(l);
      l = m;
    } else l = t;
  }
  if (l) out.push(l);
  return out;
}

function mono(g, p, texte, x, y, couleur = C.gris, taille = 17, align = "left") {
  g.font = `500 ${taille}px ${p.mono}`;
  g.fillStyle = couleur;
  g.textAlign = align;
  g.fillText(texte, x, y);
  g.textAlign = "left";
}

const dessins = {
  chapitre(g, p, d) {
    fond(g, "#0a1aa8", C.nuit);
    lueur(g, W * 0.85, H * 0.15, W * 0.6, "rgba(60,90,255,0.45)");
    g.font = `900 400px ${p.titre}`;
    g.strokeStyle = "rgba(237,234,224,0.13)";
    g.lineWidth = 2;
    g.textAlign = "right";
    g.strokeText(d.numero, W - 20, H - 40);
    g.textAlign = "left";
    mono(g, p, `SC. ${d.numero}`, M, M + 22, C.jaune, 20);
    const t = ajuste(g, d.titre.toUpperCase(), 900, p.titre, W - M * 2, 150);
    g.fillStyle = C.papier;
    g.fillText(d.titre.toUpperCase(), M, H * 0.6);
    g.fillStyle = C.jaune;
    g.fillRect(M, H * 0.6 + t * 0.18, 110, 7);
    mono(g, p, d.ligne, M, H - M, C.gris, 18);
  },

  intertitre(g, p, d, k) {
    fond(g, "#0b0f2e", C.nuit);
    lueur(g, W * 0.5, H * 1.05, W * 0.7, "rgba(0,29,253,0.55)");
    mono(g, p, d.kicker, W / 2, H * 0.3, C.jaune, 18, "center");
    g.textAlign = "center";
    g.fillStyle = C.papier;
    let t = 84;
    g.font = `900 ${t}px ${p.titre}`;
    let ls = lignes(g, d.titre.toUpperCase(), W - M * 2.5);
    while (ls.length > 2 && t > 40) {
      t -= 6;
      g.font = `900 ${t}px ${p.titre}`;
      ls = lignes(g, d.titre.toUpperCase(), W - M * 2.5);
    }
    const y0 = H * 0.52 - ((ls.length - 1) * t * 0.95) / 2;
    ls.forEach((l, i) => g.fillText(l, W / 2, y0 + i * t * 0.95 + t * 0.3));
    g.textAlign = "left";
    if (d.sous) mono(g, p, d.sous, W / 2, H * 0.8, C.gris, 18, "center");
    g.fillStyle = "rgba(237,234,224,0.25)";
    g.fillRect(W / 2 - 30, H * 0.36, 60, 1);
  },

  replique(g, p, d) {
    fond(g, "#101012", "#050507");
    lueur(g, W * 0.3, H * 0.4, W * 0.55, "rgba(0,29,253,0.35)");
    g.font = `900 220px ${p.titre}`;
    g.fillStyle = C.jaune;
    g.fillText("«", M - 8, H * 0.5);
    g.fillStyle = C.papier;
    let t = 70;
    g.font = `900 ${t}px ${p.titre}`;
    let ls = lignes(g, d.texte.toUpperCase(), W - M * 4);
    while (ls.length > 3 && t > 36) {
      t -= 4;
      g.font = `900 ${t}px ${p.titre}`;
      ls = lignes(g, d.texte.toUpperCase(), W - M * 4);
    }
    ls.forEach((l, i) => g.fillText(l, M * 2.6, H * 0.36 + i * t));
    mono(g, p, d.auteur, M * 2.6, H - M, C.gris, 17);
  },

  role(g, p, d) {
    fond(g, C.nuit, "#020310");
    lueur(g, W / 2, -H * 0.1, W * 0.6, "rgba(237,234,224,0.12)");
    mono(g, p, "dans le rôle de", W / 2, M + 30, C.gris, 18, "center");
    g.textAlign = "center";
    g.fillStyle = C.papier;
    ajuste(g, d.nom.toUpperCase(), 900, p.titre, W - M * 2, 78);
    g.fillText(d.nom.toUpperCase(), W / 2, M + 120);
    g.fillStyle = C.jaune;
    g.fillRect(W / 2 - 40, M + 142, 80, 4);
    const outils = d.outils.slice(0, 10);
    const moitie = Math.ceil(outils.length / 2);
    g.font = `400 19px ${p.mono}`;
    outils.forEach((o, i) => {
      const col = i < moitie ? 0 : 1;
      const ligne = i % moitie;
      g.textAlign = col === 0 ? "right" : "left";
      g.fillStyle = "rgba(237,234,224,0.78)";
      g.fillText(o, W / 2 + (col === 0 ? -22 : 22), M + 200 + ligne * 34);
    });
    g.textAlign = "left";
  },

  archive(g, p, d, k) {
    const r = hasard(k + 5);
    fond(g, "#06083a", C.nuit);
    const annee = (d.date.match(/\d{4}/g) || [""]).pop();
    g.font = `900 330px ${p.titre}`;
    g.lineWidth = 2;
    g.strokeStyle = "rgba(60,90,255,0.55)";
    g.strokeText(annee, M - 10, H * 0.68);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = `rgba(237,234,224,${0.04 + r() * 0.05})`;
      g.fillRect(0, r() * H, W, 1);
    }
    mono(g, p, `archive ${String(d.index + 1).padStart(2, "0")}, ${d.genre.toLowerCase()}`, W - M, M + 20, C.jaune, 17, "right");
    g.fillStyle = C.papier;
    g.textAlign = "right";
    let t = 56;
    g.font = `900 ${t}px ${p.titre}`;
    let ls = lignes(g, d.titre.toUpperCase(), W * 0.62);
    while (ls.length > 2 && t > 32) {
      t -= 4;
      g.font = `900 ${t}px ${p.titre}`;
      ls = lignes(g, d.titre.toUpperCase(), W * 0.62);
    }
    const y0 = H - M - 52 - (ls.length - 1) * t;
    ls.forEach((l, i) => g.fillText(l, W - M, y0 + i * t));
    g.textAlign = "left";
    mono(g, p, d.lieu, W - M, H - M - 14, C.gris, 17, "right");
    mono(g, p, d.date, M, H - M - 14, C.papier, 17);
  },

  affiche(g, p, d, k) {
    const r = hasard(k * 31 + 7);
    fond(g, "#0016c4", "#02041a");
    // Soleil couchant géométrique et horizon rayé
    const cx = W * (0.3 + r() * 0.4);
    g.fillStyle = C.jaune;
    g.beginPath();
    g.arc(cx, H * 0.5, H * 0.24, Math.PI, 0);
    g.fill();
    g.fillStyle = "#02041a";
    for (let i = 0; i < 6; i++) g.fillRect(0, H * 0.5 - i * 14 - 6, W, 3 + i * 0.6);
    g.fillRect(0, H * 0.5, W, H);
    lueur(g, cx, H * 0.5, W * 0.5, "rgba(249,235,12,0.18)");
    mono(g, p, "à l'affiche", M, M + 18, C.papier, 17);
    mono(g, p, d.annee, W - M, M + 18, C.papier, 17, "right");
    g.textAlign = "center";
    g.fillStyle = C.papier;
    ajuste(g, d.titre.toUpperCase(), 900, p.titre, W - M * 2, 110);
    g.fillText(d.titre.toUpperCase(), W / 2, H * 0.74);
    g.font = `400 17px ${p.mono}`;
    g.fillStyle = C.gris;
    g.fillText(d.stack.slice(0, 5).join("   "), W / 2, H - M + 4);
    g.textAlign = "left";
    if (d.statut) {
      g.font = `500 15px ${p.mono}`;
      const l = g.measureText(d.statut).width + 20;
      g.strokeStyle = C.jaune;
      g.lineWidth = 1.5;
      g.strokeRect(W / 2 - l / 2, H * 0.79, l, 28);
      g.fillStyle = C.jaune;
      g.textAlign = "center";
      g.fillText(d.statut, W / 2, H * 0.79 + 19);
      g.textAlign = "left";
    }
  },

  amorce(g, p, d) {
    g.fillStyle = "#1a1a20";
    g.fillRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.moveTo(W / 2, H / 2);
    g.arc(W / 2, H / 2, W, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * d.part);
    g.closePath();
    g.fillStyle = "rgba(237,234,224,0.12)";
    g.fill();
    g.restore();
    g.strokeStyle = "rgba(237,234,224,0.55)";
    g.lineWidth = 3;
    for (const rr of [0.4, 0.31]) {
      g.beginPath();
      g.arc(W / 2, H / 2, H * rr, 0, Math.PI * 2);
      g.stroke();
    }
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(W / 2, 0);
    g.lineTo(W / 2, H);
    g.moveTo(0, H / 2);
    g.lineTo(W, H / 2);
    g.stroke();
    g.font = `900 190px ${p.titre}`;
    g.fillStyle = C.papier;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(d.texte, W / 2, H / 2 + 8);
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
  },

  fin(g, p, d) {
    fond(g, "#000", "#05071a");
    lueur(g, W / 2, H / 2, W * 0.5, "rgba(0,29,253,0.35)");
    g.textAlign = "center";
    g.font = `900 230px ${p.titre}`;
    g.lineWidth = 2.5;
    g.strokeStyle = C.papier;
    g.strokeText(d.titre.toUpperCase(), W / 2, H * 0.66);
    g.textAlign = "left";
    if (d.sous) mono(g, p, d.sous, W / 2, H - M, C.gris, 18, "center");
  },
};

export function dessinerCarte(g, polices, d, k) {
  g.save();
  dessins[d.type](g, polices, d, k);
  g.restore();
  finition(g, k + 1, d.type !== "amorce");
  // Ligne de cadre, comme une fenêtre de projection
  g.strokeStyle = "rgba(237,234,224,0.18)";
  g.lineWidth = 2;
  g.strokeRect(14, 14, W - 28, H - 28);
}
