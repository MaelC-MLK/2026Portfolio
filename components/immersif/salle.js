// Scène 3D de la version immersive : une pellicule enroulée en hélice autour du spectateur,
// dans une nébuleuse. La caméra tourne et descend avec le défilement, puis recule au générique
// pour montrer la bobine entière.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { dessinerCarte, W, H as HC } from "./cartes";

const R = 6; // rayon de l'hélice
const H = 2.3; // hauteur de la pellicule
const PAS = 3.3; // descente par tour
const IMAGE = Math.PI / 6; // une image tous les 30°
const ECART = 5; // images entre deux chapitres
const AVANT = 4; // images d'amorce avant le premier chapitre
const NUIT = 0x05071a;

const angleDe = (c) => c * ECART * IMAGE;
const yDe = (a) => (-a / (Math.PI * 2)) * PAS;
const point = (a, r = R) => new THREE.Vector3(Math.cos(a) * r, yDe(a), Math.sin(a) * r);
const lisser = (x) => x * x * (3 - 2 * x);
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function toile(w, h, dessin) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dessin(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Bande de pellicule : bords noirs, code de bord, perforations et fenêtre transparentes
const texturePellicule = (police) =>
  toile(512, 376, (g, w, h) => {
    const bande = h * 0.12;
    g.fillStyle = "#0a0a10";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(249,235,12,0.35)";
    g.font = `500 11px ${police}`;
    g.fillText("MC 2026", w * 0.08, bande * 0.95);
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.3) * (w / 6);
      g.clearRect(x, bande * 0.22, w / 14, bande * 0.42);
      g.clearRect(x, h - bande * 0.64, w / 14, bande * 0.42);
    }
    g.clearRect(w * 0.03, bande, w * 0.94, h - bande * 2);
  });

function ruban(aMin, aMax) {
  const n = Math.ceil((aMax - aMin) / (IMAGE / 12));
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const a = aMin + ((aMax - aMin) * i) / n;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    const y = yDe(a);
    pos.push(x, y + H / 2, z, x, y - H / 2, z);
    const u = (a - aMin) / IMAGE;
    uv.push(u, 1, u, 0);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// Ciel : nébuleuse bleue en bruit fractal, avec une bande lactée et de rares reflets chauds
function nebuleuse() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uT; varying vec3 vDir;
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float bruit(vec3 x) {
        vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      float fbm(vec3 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * bruit(p); p *= 2.03; a *= 0.5; } return v; }
      void main() {
        vec3 d = normalize(vDir);
        float n = fbm(d * 2.4 + vec3(0.0, uT * 0.012, uT * 0.004));
        float n2 = fbm(d * 5.5 - vec3(uT * 0.006));
        vec3 col = vec3(0.004, 0.006, 0.03);
        col += vec3(0.0, 0.03, 0.55) * pow(n, 3.2) * 1.4;
        col += vec3(0.08, 0.12, 0.6) * pow(n2, 4.0) * 0.6;
        float bande = exp(-pow(d.y * 2.6 + sin(d.x * 2.0 + d.z) * 0.5, 2.0));
        col += vec3(0.25, 0.3, 0.75) * bande * pow(n2, 2.5) * 0.45;
        col += vec3(0.95, 0.85, 0.02) * pow(max(n - 0.58, 0.0) * 2.2, 3.0) * 0.25;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(120, 48, 32), mat);
}

// Nuage de points qui scintillent et dérivent (étoiles, poussière dans le faisceau)
function nuage(n, place, { taille, couleur, opacite, derive, pr }) {
  const pos = new Float32Array(n * 3);
  const phase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    place(pos, i * 3);
    phase[i] = Math.random() * 100;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uTaille: { value: taille * pr },
      uDerive: { value: derive },
      uCouleur: { value: new THREE.Color(couleur) },
      uOpacite: { value: opacite },
    },
    vertexShader: `
      attribute float aPhase; uniform float uT; uniform float uTaille; uniform float uDerive; varying float vA;
      void main() {
        vec3 p = position;
        p.y += sin(uT * 0.25 + aPhase) * uDerive;
        p.x += cos(uT * 0.2 + aPhase * 1.3) * uDerive * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uTaille * (0.5 + 0.5 * fract(aPhase)) * (300.0 / -mv.z);
        vA = 0.55 + 0.45 * sin(uT * (0.8 + fract(aPhase * 7.0) * 2.5) + aPhase);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uCouleur; uniform float uOpacite; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uCouleur, a * a * vA * uOpacite);
      }`,
  });
  return new THREE.Points(g, m);
}

// Faisceau du projecteur : cône ouvert, plus dense près de la source et sur les bords tournés vers nous
function faisceau() {
  const geo = new THREE.ConeGeometry(1, 1, 48, 1, true);
  geo.translate(0, -0.5, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uOpacite: { value: 0.3 } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacite; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(abs(dot(vN, vV)), 1.6);
        float a = f * (0.1 + 0.9 * vUv.y * vUv.y) * uOpacite;
        gl_FragColor = vec4(1.0, 0.95, 0.8, a);
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

// Passe finale : aberration chromatique liée à la vitesse, vignette, grain léger
const passeFilm = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uAberr: { value: 0.002 }, uGrain: { value: 0.012 }, uNB: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uT; uniform float uAberr; uniform float uGrain; uniform float uNB; varying vec2 vUv;
    float rand(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * uAberr * (0.6 + r2 * 3.0);
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= 1.0 - smoothstep(0.12, 0.55, r2) * 0.6;
      col += (rand(vUv * 1000.0 + fract(uT) * 50.0) - 0.5) * (uGrain + uNB * 0.05);
      // Mode secret : noir et blanc contrasté qui papillote, comme un vieux film
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 nb = vec3(smoothstep(0.0, 0.8, l)) * (0.9 + 0.1 * sin(uT * 60.0));
      col = mix(col, nb, uNB);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// Bobine dorée à ramasser : jante, moyeu et rayons
function bobineDoree() {
  const or = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.82, 0.04), transparent: true });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 40), or));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20).rotateX(Math.PI / 2), or));
  for (let i = 0; i < 3; i++) {
    const rayon = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.022, 0.02), or);
    rayon.rotation.z = (i * Math.PI) / 3;
    g.add(rayon);
  }
  return g;
}

export async function creerSalle(canvas, { bobine, reduit, trouvees = [] }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }

  const style = getComputedStyle(document.documentElement);
  const polices = {
    titre: style.getPropertyValue("--font-titre").trim() || "Impact, sans-serif",
    mono: style.getPropertyValue("--font-mono").trim() || "monospace",
  };
  await Promise.all([
    document.fonts.load(`900 100px ${polices.titre}`),
    document.fonts.load(`400 20px ${polices.mono}`),
    document.fonts.load(`500 20px ${polices.mono}`),
  ]).catch(() => {});

  const petit = window.innerWidth < 700;
  const pr = Math.min(window.devicePixelRatio, petit ? 1.5 : 1.75);
  renderer.setPixelRatio(pr);
  renderer.setClearColor(NUIT);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(NUIT, 0.05);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 300);

  const nbChapitres = bobine.filter((d) => d.type === "chapitre").length;
  const dernier = nbChapitres - 1;
  const aMin = angleDe(0) - (AVANT + 0.5) * IMAGE;
  const aMax = aMin + bobine.length * IMAGE;

  const tPellicule = texturePellicule(polices.mono);
  tPellicule.wrapS = THREE.RepeatWrapping;
  scene.add(
    new THREE.Mesh(ruban(aMin, aMax), new THREE.MeshBasicMaterial({ map: tPellicule, alphaTest: 0.5, side: THREE.DoubleSide })),
  );

  // Une image par fenêtre ; face avant seulement, pour voir à travers la bobine depuis l'extérieur
  const largeur = 2 * (R - 0.18) * Math.tan(IMAGE / 2) * 0.9;
  const geoImage = new THREE.PlaneGeometry(largeur, H * 0.74);
  const images = bobine.map((d, k) => {
    const a = aMin + (k + 0.5) * IMAGE;
    const map = toile(W, HC, (g) => dessinerCarte(g, polices, d, k));
    const m = new THREE.Mesh(geoImage, new THREE.MeshBasicMaterial({ map }));
    const base = point(a, R - 0.18);
    m.position.copy(base);
    m.lookAt(0, base.y, 0);
    scene.add(m);
    const chapitre = d.type === "chapitre" ? (k - AVANT) / ECART : -1;
    return { m, a, base, chapitre };
  });

  const ciel = nebuleuse();
  ciel.renderOrder = -1;
  scene.add(ciel);

  const yMilieu = (yDe(aMin) + yDe(aMax)) / 2;
  const yHaut = yDe(aMin) + 4;
  const yBas = yDe(aMax) - 4;
  const poussiere = nuage(
    petit ? 700 : 1800,
    (p, i) => {
      const r = Math.sqrt(Math.random()) * (R - 0.6);
      const t = Math.random() * Math.PI * 2;
      p[i] = Math.cos(t) * r;
      p[i + 1] = yBas + Math.random() * (yHaut - yBas);
      p[i + 2] = Math.sin(t) * r;
    },
    { taille: 0.035, couleur: 0xfff1c8, opacite: 0.9, derive: reduit ? 0 : 0.35, pr },
  );
  const etoiles = nuage(
    petit ? 1200 : 2600,
    (p, i) => {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 50);
      p[i] = v.x;
      p[i + 1] = v.y + (yHaut + yBas) / 2;
      p[i + 2] = v.z;
    },
    { taille: 0.55, couleur: 0xedeae0, opacite: 1, derive: 0, pr },
  );
  scene.add(poussiere, etoiles);

  const cone = faisceau();
  scene.add(cone);

  // Bobines dorées cachées dans les interstices de la pellicule, une par chapitre
  const bobines = Array.from({ length: nbChapitres }, (_, id) => {
    const a = angleDe(id) + 2.5 * IMAGE;
    const g = bobineDoree();
    g.position.copy(point(a, R - 1.3));
    g.position.y += id % 2 ? -1.65 : 1.65;
    g.lookAt(0, g.position.y, 0);
    const trouvee = trouvees.includes(id);
    g.visible = !trouvee;
    scene.add(g);
    return { id, g, base: g.position.y, trouvee, depart: -1, cible: null };
  });

  // Post traitement
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(pr);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.55, 0.62);
  composer.addPass(bloom);
  const film = new ShaderPass(passeFilm);
  composer.addPass(film);
  composer.addPass(new OutputPass());

  let cible = 0;
  let courant = 0;
  const souris = { x: 0, y: 0 };
  const lisse = { x: 0, y: 0 };
  let etroit = false;
  let fovBase = 52;

  const surSouris = (e) => {
    souris.x = (e.clientX / window.innerWidth) * 2 - 1;
    souris.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const redimensionner = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    etroit = camera.aspect < 0.9;
    fovBase = etroit ? 74 : 52;
  };
  redimensionner();
  window.addEventListener("resize", redimensionner);
  if (!reduit) window.addEventListener("pointermove", surSouris, { passive: true });

  const haut = new THREE.Vector3(0, -1, 0);
  const sommet = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const visee = new THREE.Vector3();
  const dedans = new THREE.Vector3();
  const dehors = new THREE.Vector3();
  const horloge = new THREE.Clock();
  let rafale = 0;
  let finNB = -10;
  const ecran = new THREE.Vector3();

  const rendre = () => {
    const t = horloge.getElapsedTime();
    courant = reduit ? cible : courant + (cible - courant) * 0.065;
    const vitesse = reduit ? 0 : cible - courant;
    lisse.x += (souris.x - lisse.x) * 0.05;
    lisse.y += (souris.y - lisse.y) * 0.05;

    // Après le générique, la caméra parcourt les dernières images (0,8 chapitre), puis recule
    const a = angleDe(Math.min(courant, dernier + 0.8));
    const y = yDe(a);
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    // Plan final : au générique, la caméra recule sur le même axe et sort de la bobine
    const fin = lisser(borne((courant - (dernier + 0.8)) / 0.4));

    dedans.set(-cx * 1.4 - cz * lisse.x * 0.3, y + 0.2 - lisse.y * 0.25, -cz * 1.4 + cx * lisse.x * 0.3);
    const recul = R + (etroit ? 18 : 11);
    dehors.set(-cx * recul, yMilieu + 2.5, -cz * recul);
    camera.position.lerpVectors(dedans, dehors, fin);
    visee.copy(point(a - (etroit ? 0 : 0.38) * (1 - fin) + lisse.x * 0.05));
    visee.y = y - (etroit ? 0.75 : 0) * (1 - fin) - fin * 1.2;
    const decale = etroit ? 0 : 3.2;
    visee.lerp(new THREE.Vector3(cz * decale, yMilieu - 0.5, -cx * decale), fin);
    camera.lookAt(visee);
    camera.rotateZ(borne(vitesse * 0.12, -0.06, 0.06));
    camera.fov = fovBase + Math.min(Math.abs(vitesse) * 10, 9) + fin * 6;
    camera.updateProjectionMatrix();
    scene.fog.density = 0.05 - fin * 0.035;

    // Le projecteur, au dessus et derrière le spectateur, vise l'image en cours
    sommet.set(-cx * 2.6, y + 1.5, -cz * 2.6);
    dir.copy(point(a, R)).sub(sommet);
    const long = dir.length();
    cone.position.copy(sommet);
    cone.quaternion.setFromUnitVectors(haut, dir.normalize());
    cone.scale.set(1.3, long, 1.3);
    cone.material.uniforms.uOpacite.value = (1 - fin) * (reduit ? 0.3 : 0.3 + Math.sin(t * 23) * 0.015 + Math.sin(t * 7) * 0.012);

    // Les images s'allument quand le faisceau passe ; le carton du chapitre avance vers le spectateur
    const aCam = angleDe(courant);
    for (const { m, a: ai, base, chapitre } of images) {
      const proche = Math.max(0, 1 - Math.abs(ai - aCam) / (IMAGE * 2.4)) ** 1.5;
      let lum = 0.22 + 0.78 * proche;
      if (!reduit) lum *= 0.97 + Math.sin(t * 24 + ai * 9) * 0.03;
      lum = Math.max(lum, fin * 0.75);
      m.material.color.setScalar(lum);
      if (chapitre >= 0) {
        const p = lisser(Math.max(0, 1 - Math.abs(courant - chapitre) * 1.4)) * (1 - fin);
        const r = R - 0.18 - p * 0.7;
        m.position.set(Math.cos(ai) * r, base.y, Math.sin(ai) * r);
        m.scale.setScalar(1 + 0.1 * p);
      }
    }

    ciel.position.copy(camera.position);
    ciel.material.uniforms.uT.value = t;
    poussiere.material.uniforms.uT.value = t;
    etoiles.material.uniforms.uT.value = reduit ? 0 : t;
    poussiere.material.uniforms.uOpacite.value = 0.9 * (1 - fin * 0.7);
    film.uniforms.uT.value = t;
    film.uniforms.uNB.value = t < finNB ? 1 : Math.max(0, 1 - (t - finNB) * 1.5);

    // Bobines : rotation, ramassage, et bouton HTML posé sur la bobine pour la souris, le toucher et le clavier
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const b of bobines) {
      if (!b.g.visible) {
        if (b.cible) b.cible.style.visibility = "hidden";
        continue;
      }
      if (!reduit) {
        b.g.rotateZ(0.02);
        b.g.position.y = b.base + Math.sin(t * 1.3 + b.id) * 0.06;
      }
      if (b.depart >= 0) {
        const k = reduit ? 1 : (t - b.depart) / 0.6;
        b.g.scale.setScalar(1 + k * 1.6);
        b.g.traverse((o) => o.material && (o.material.opacity = 1 - k));
        if (k >= 1) b.g.visible = false;
      }
      if (b.cible) {
        ecran.copy(b.g.position).project(camera);
        const loin = camera.position.distanceTo(b.g.position) > 9;
        const visible = !b.trouvee && fin < 0.3 && !loin && ecran.z < 1 && Math.abs(ecran.x) < 0.95 && Math.abs(ecran.y) < 0.9;
        b.cible.style.visibility = visible ? "visible" : "hidden";
        if (visible) b.cible.style.transform = `translate(${((ecran.x + 1) / 2) * w}px, ${((1 - ecran.y) / 2) * h}px)`;
      }
    }
    film.uniforms.uAberr.value = reduit ? 0.0015 : 0.0015 + Math.min(Math.abs(vitesse) * 0.035, 0.014);

    composer.render();
    rafale = requestAnimationFrame(rendre);
  };
  rendre();

  return {
    aller(c) {
      cible = c;
    },
    lier(id, el) {
      if (bobines[id]) bobines[id].cible = el;
    },
    ramasser(id) {
      const b = bobines[id];
      if (!b || b.trouvee) return;
      b.trouvee = true;
      b.depart = horloge.getElapsedTime();
    },
    action() {
      finNB = horloge.getElapsedTime() + 5;
    },
    detruire() {
      cancelAnimationFrame(rafale);
      window.removeEventListener("resize", redimensionner);
      window.removeEventListener("pointermove", surSouris);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      composer.dispose();
      renderer.dispose();
    },
  };
}
