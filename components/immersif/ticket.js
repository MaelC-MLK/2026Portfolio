// Ticket de séance téléchargeable, dessiné au canvas avec les polices du site
export function telechargerTicket({ duree, scenes, bobines, succes, rang, place, domaine }) {
  const w = 1200;
  const h = 480;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const style = getComputedStyle(document.documentElement);
  const titre = style.getPropertyValue("--font-titre").trim() || "Impact, sans-serif";
  const mono = style.getPropertyValue("--font-mono").trim() || "monospace";
  const talon = 880;

  // Corps bleu nuit, talon jaune, encoches de découpe
  const d = g.createLinearGradient(0, 0, talon, h);
  d.addColorStop(0, "#0a1aa8");
  d.addColorStop(1, "#05071A");
  g.fillStyle = d;
  g.fillRect(0, 0, talon, h);
  g.fillStyle = "#F9EB0C";
  g.fillRect(talon, 0, w - talon, h);
  g.globalCompositeOperation = "destination-out";
  for (const y of [0, h]) {
    g.beginPath();
    g.arc(talon, y, 26, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = "source-over";
  g.setLineDash([10, 10]);
  g.strokeStyle = "rgba(5,7,26,0.5)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(talon, 40);
  g.lineTo(talon, h - 40);
  g.stroke();
  g.setLineDash([]);

  g.fillStyle = "#F9EB0C";
  g.font = `500 24px ${mono}`;
  g.fillText("TICKET DE SÉANCE", 60, 80);
  g.fillStyle = "#EDEAE0";
  g.font = `900 104px ${titre}`;
  g.fillText("MAËL CHERON", 60, 190);
  g.font = `500 26px ${mono}`;
  g.fillStyle = "rgba(237,234,224,0.7)";
  g.fillText("le film, version immersive", 60, 236);

  const stats = [
    ["Durée", duree],
    ["Scènes", `${scenes}/6`],
    ["Bobines", `${bobines}/6`],
    ["Succès", `${succes.length}/5`],
  ];
  stats.forEach(([l, v], i) => {
    const x = 60 + i * 200;
    g.fillStyle = "rgba(237,234,224,0.6)";
    g.font = `400 20px ${mono}`;
    g.fillText(l, x, 320);
    g.fillStyle = "#EDEAE0";
    g.font = `900 56px ${titre}`;
    g.fillText(v, x, 378);
  });
  g.fillStyle = "rgba(237,234,224,0.6)";
  g.font = `400 20px ${mono}`;
  g.fillText(succes.length ? succes.join(", ") : "Aucun succès, pour l'instant", 60, 430);

  g.fillStyle = "#05071A";
  g.textAlign = "center";
  const cx = talon + (w - talon) / 2;
  g.font = `500 22px ${mono}`;
  g.fillText("RANG", cx, 120);
  g.fillText("PLACE", cx, 270);
  g.font = `900 110px ${titre}`;
  g.fillText(rang, cx, 225);
  g.fillText(String(place), cx, 375);
  g.font = `400 18px ${mono}`;
  g.fillText(domaine, cx, 440);

  c.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ticket-mael-cheron.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
