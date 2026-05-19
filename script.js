/* ===========================================================
   FORMULA 1 EXPERIENCE — main script
   Vanilla JS + Three.js + GSAP.
   - Persistent WebGL canvas across virtual routes.
   - Procedural concept F1 chassis built from Three primitives.
   - Wind tunnel particle system.
   - Web Audio API engine synth (rpm follows drag speed).
   - localStorage user + favorite team theme persistence.
   =========================================================== */

import * as THREE from "three";

/* ---------- DATA ---------- */

const TEAMS = [
  {
    id: "ferrari", name: "Scuderia Ferrari", country: "Italy", logo: "▲",
    accent: "#e10600", accent2: "#ff5b54", accentGlow: "225,6,0",
    cars: [{
      name: "SF-26", year: 2026,
      specs: { topSpeed: 372, power: 1015, downforce: 92, aero: 88, weight: 798, reliability: 91 },
      history: "Founded by Enzo Ferrari in 1929, Scuderia Ferrari is the oldest and most successful team in Formula 1, with 16 Constructors' Championships and 15 Drivers' titles. The SF-26 marks a new chapter in the hybrid era."
    }],
    drivers: [
      { name: "Charles Leclerc", number: 16 },
      { name: "Lewis Hamilton", number: 44 }
    ],
    points: 612, wins: 9
  },
  {
    id: "mercedes", name: "Mercedes-AMG Petronas", country: "Germany", logo: "★",
    accent: "#27f4d2", accent2: "#00d2be", accentGlow: "39,244,210",
    cars: [{
      name: "W17", year: 2026,
      specs: { topSpeed: 368, power: 1010, downforce: 95, aero: 94, weight: 798, reliability: 96 },
      history: "Mercedes returned to F1 as a constructor in 2010 and dominated the turbo-hybrid era, winning eight consecutive Constructors' titles between 2014 and 2021."
    }],
    drivers: [
      { name: "George Russell", number: 63 },
      { name: "Andrea Kimi Antonelli", number: 12 }
    ],
    points: 584, wins: 7
  },
  {
    id: "redbull", name: "Oracle Red Bull Racing", country: "Austria", logo: "✦",
    accent: "#3671c6", accent2: "#ffd700", accentGlow: "54,113,198",
    cars: [{
      name: "RB22", year: 2026,
      specs: { topSpeed: 374, power: 1020, downforce: 98, aero: 97, weight: 798, reliability: 93 },
      history: "Red Bull entered F1 in 2005 and built a four-time championship dynasty with Sebastian Vettel, then a second era with Max Verstappen from 2021."
    }],
    drivers: [
      { name: "Max Verstappen", number: 1 },
      { name: "Yuki Tsunoda", number: 22 }
    ],
    points: 698, wins: 12
  },
  {
    id: "mclaren", name: "McLaren Formula 1 Team", country: "United Kingdom", logo: "◈",
    accent: "#ff8000", accent2: "#47c7fc", accentGlow: "255,128,0",
    cars: [{
      name: "MCL39", year: 2026,
      specs: { topSpeed: 370, power: 1012, downforce: 96, aero: 95, weight: 798, reliability: 95 },
      history: "Founded by Bruce McLaren in 1963, McLaren is the second-oldest active team. Their resurgence in the mid-2020s brought them back to the front of the grid."
    }],
    drivers: [
      { name: "Lando Norris", number: 4 },
      { name: "Oscar Piastri", number: 81 }
    ],
    points: 666, wins: 10
  },
  {
    id: "aston", name: "Aston Martin Aramco", country: "United Kingdom", logo: "❖",
    accent: "#229971", accent2: "#37bedd", accentGlow: "34,153,113",
    cars: [{
      name: "AMR26", year: 2026,
      specs: { topSpeed: 365, power: 1005, downforce: 90, aero: 89, weight: 798, reliability: 90 },
      history: "Aston Martin returned to F1 in 2021 after a 61-year absence, building a state-of-the-art factory at Silverstone and signing two-time champion Fernando Alonso."
    }],
    drivers: [
      { name: "Fernando Alonso", number: 14 },
      { name: "Lance Stroll", number: 18 }
    ],
    points: 312, wins: 1
  },
  {
    id: "alpine", name: "BWT Alpine F1 Team", country: "France", logo: "△",
    accent: "#00a1e8", accent2: "#ff007f", accentGlow: "0,161,232",
    cars: [{
      name: "A526", year: 2026,
      specs: { topSpeed: 362, power: 1000, downforce: 87, aero: 86, weight: 798, reliability: 88 },
      history: "Born from the historic Renault works team, Alpine carries forward the French manufacturer's F1 legacy that dates back to 1977."
    }],
    drivers: [
      { name: "Pierre Gasly", number: 10 },
      { name: "Franco Colapinto", number: 43 }
    ],
    points: 156, wins: 0
  },
  {
    id: "williams", name: "Williams Racing", country: "United Kingdom", logo: "◯",
    accent: "#64c4ff", accent2: "#005aff", accentGlow: "100,196,255",
    cars: [{
      name: "FW48", year: 2026,
      specs: { topSpeed: 360, power: 998, downforce: 85, aero: 84, weight: 798, reliability: 87 },
      history: "Founded by Sir Frank Williams in 1977, the team won nine Constructors' Championships in the 80s and 90s and remains one of the sport's most storied names."
    }],
    drivers: [
      { name: "Alexander Albon", number: 23 },
      { name: "Carlos Sainz Jr.", number: 55 }
    ],
    points: 198, wins: 0
  },
  {
    id: "rb", name: "Visa Cash App RB", country: "Italy", logo: "▽",
    accent: "#6692ff", accent2: "#ffffff", accentGlow: "102,146,255",
    cars: [{
      name: "VCARB02", year: 2026,
      specs: { topSpeed: 361, power: 1002, downforce: 86, aero: 85, weight: 798, reliability: 89 },
      history: "Originally Minardi, then Toro Rosso, then AlphaTauri — Red Bull's sister team is famed for launching young drivers, including Sebastian Vettel and Max Verstappen."
    }],
    drivers: [
      { name: "Liam Lawson", number: 30 },
      { name: "Isack Hadjar", number: 6 }
    ],
    points: 142, wins: 0
  },
  {
    id: "sauber", name: "Stake F1 Team Kick Sauber", country: "Switzerland", logo: "◇",
    accent: "#52e252", accent2: "#000000", accentGlow: "82,226,82",
    cars: [{
      name: "C46", year: 2026,
      specs: { topSpeed: 358, power: 995, downforce: 82, aero: 81, weight: 798, reliability: 84 },
      history: "Sauber has competed in F1 since 1993 and will be reborn as the Audi works team in 2026, marking the German manufacturer's first F1 entry."
    }],
    drivers: [
      { name: "Nico Hülkenberg", number: 27 },
      { name: "Gabriel Bortoleto", number: 5 }
    ],
    points: 64, wins: 0
  },
  {
    id: "haas", name: "MoneyGram Haas F1 Team", country: "United States", logo: "▣",
    accent: "#b6babd", accent2: "#e10600", accentGlow: "182,186,189",
    cars: [{
      name: "VF-26", year: 2026,
      specs: { topSpeed: 359, power: 997, downforce: 83, aero: 82, weight: 798, reliability: 85 },
      history: "Haas became the first American-led F1 team in 30 years when they debuted in 2016, operating from bases in North Carolina, Italy and the UK."
    }],
    drivers: [
      { name: "Esteban Ocon", number: 31 },
      { name: "Oliver Bearman", number: 87 }
    ],
    points: 78, wins: 0
  }
];

const HISTORY = [
  { year: 1950, title: "World Championship Begins", body: "The first Formula One World Championship season takes place. Giuseppe Farina wins the inaugural title at Silverstone." },
  { year: 1958, title: "First Constructors' Trophy", body: "Vanwall wins the inaugural International Cup for F1 Manufacturers — the predecessor of today's Constructors' Championship." },
  { year: 1977, title: "Ground-Effect Revolution", body: "Lotus 78 introduces ground-effect aerodynamics, fundamentally changing F1 car design for decades to come." },
  { year: 1988, title: "McLaren's Perfect Season", body: "Senna & Prost win 15 of 16 races. The MP4/4 becomes one of the most dominant cars in F1 history." },
  { year: 1994, title: "Imola Tragedy & Safety Rebirth", body: "The deaths of Senna and Ratzenberger trigger a sweeping safety revolution that reshapes the sport." },
  { year: 2000, title: "Ferrari's Schumacher Era", body: "Michael Schumacher delivers Ferrari's first drivers' title in 21 years, beginning a run of five consecutive championships." },
  { year: 2009, title: "KERS & Aero Revolution", body: "Kinetic energy recovery debuts. Brawn GP rises from administration to win both titles." },
  { year: 2014, title: "Turbo-Hybrid Era", body: "1.6L V6 turbo-hybrid power units arrive, ushering in Mercedes' historic eight-title dynasty." },
  { year: 2022, title: "Ground-Effect Returns", body: "All-new technical regulations bring ground-effect aerodynamics back, designed to improve close racing." },
  { year: 2026, title: "Next-Gen Power Units", body: "50/50 electric/combustion split, 100% sustainable fuels, active aerodynamics. Audi joins as a works manufacturer." }
];

/* ---------- ROUTER ---------- */

const views = {
  current: "home",
  go(route, opts = {}) {
    if (this.current === route && !opts.force) return;
    const prev = document.querySelector(`.view[data-view="${this.current}"]`);
    const next = document.querySelector(`.view[data-view="${route}"]`);
    if (!next) return;
    if (prev) prev.classList.remove("active");
    next.classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.route === route));
    this.current = route;
    sceneController.onRouteChange(route, opts);
  }
};

document.querySelectorAll("[data-route]").forEach(el => {
  el.addEventListener("click", () => views.go(el.dataset.route));
});

/* ---------- THEME ---------- */

function applyTheme(team) {
  const root = document.documentElement.style;
  root.setProperty("--accent", team.accent);
  root.setProperty("--accent-2", team.accent2);
  root.setProperty("--accent-glow", team.accentGlow);
}

function driverPhotoFor(driver, accent = "#e10600") {
  const initials = driver.name
    .split(" ")
    .map(word => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${accent}" />
          <stop offset="100%" stop-color="#121212" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="60" ry="60" fill="url(#g)" />
      <text x="50%" y="57%" dominant-baseline="middle" text-anchor="middle"
            font-family="Orbitron, sans-serif" font-size="52" fill="#ffffff" opacity="0.92">
        ${initials}
      </text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* ---------- WEB AUDIO ENGINE ---------- */

const engine = {
  ctx: null, master: null, osc1: null, osc2: null, lfo: null, lfoGain: null,
  noise: null, noiseGain: null,
  targetFreq: 60, currentFreq: 60,
  started: false,
  init() {
    if (this.started) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0;
    this.master.connect(this.ctx.destination);

    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = "sawtooth";
    this.osc1.frequency.value = 60;
    const g1 = this.ctx.createGain(); g1.gain.value = 0.18;
    this.osc1.connect(g1).connect(this.master);

    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = "square";
    this.osc2.frequency.value = 30;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.05;
    this.osc2.connect(g2).connect(this.master);

    // breathing LFO
    this.lfo = this.ctx.createOscillator();
    this.lfo.frequency.value = 4;
    this.lfoGain = this.ctx.createGain();
    this.lfoGain.gain.value = 3;
    this.lfo.connect(this.lfoGain).connect(this.osc1.frequency);

    this.osc1.start(); this.osc2.start(); this.lfo.start();

    // Tick — engine breathes toward target frequency
    setInterval(() => {
      if (!this.ctx) return;
      this.currentFreq += (this.targetFreq - this.currentFreq) * 0.08;
      this.targetFreq += (60 - this.targetFreq) * 0.04; // idle gravity
      this.osc1.frequency.setTargetAtTime(this.currentFreq, this.ctx.currentTime, 0.05);
      this.osc2.frequency.setTargetAtTime(this.currentFreq * 0.5, this.ctx.currentTime, 0.05);
    }, 40);

    // Fade in
    this.master.gain.setTargetAtTime(0.12, this.ctx.currentTime, 1.2);
    this.started = true;
  },
  rev(amount) { // amount 0..1
    this.targetFreq = 60 + amount * 280;
  },
  click() {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 1200 + Math.random() * 400;
    g.gain.value = 0.0;
    o.connect(g).connect(this.master);
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0.0, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.start(t); o.stop(t + 0.15);
  }
};

// kick audio on first user gesture
const armAudio = () => {
  engine.init();
  if (engine.ctx && engine.ctx.state === "suspended") engine.ctx.resume();
  window.removeEventListener("pointerdown", armAudio);
  window.removeEventListener("keydown", armAudio);
};
window.addEventListener("pointerdown", armAudio);
window.addEventListener("keydown", armAudio);

document.addEventListener("mouseover", (e) => {
  if (e.target.closest("button")) engine.click();
});

/* ===========================================================
   THREE.JS SCENE — persistent across views
   =========================================================== */

const sceneController = (() => {
  const canvas = document.getElementById("bg-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050505, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050505, 14, 40);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 1.6, 9);

  // Lights
  const ambient = new THREE.AmbientLight(0x202028, 0.8);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(6, 8, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xff3030, 4, 30);
  rim.position.set(-6, 2, -4);
  scene.add(rim);
  const accentLight = new THREE.PointLight(0xff3030, 3, 30);
  accentLight.position.set(6, 3, 5);
  scene.add(accentLight);

  // Floor — reflective grid
  const floorGeo = new THREE.PlaneGeometry(80, 80, 40, 40);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x070708, roughness: 0.55, metalness: 0.6,
    wireframe: false
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.55;
  scene.add(floor);

  // Glow grid overlay
  const gridHelper = new THREE.GridHelper(80, 80, 0xff3030, 0x1a1a1a);
  gridHelper.position.y = -0.54;
  gridHelper.material.opacity = 0.18;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  // ---------- CAR (procedural) ----------
  const car = new THREE.Group();
  scene.add(car);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe10600, roughness: 0.2, metalness: 0.9, emissive: 0x000000
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xff5b54, emissive: 0xff5b54, emissiveIntensity: 1.4,
    roughness: 0.4, metalness: 0.4
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a, roughness: 0.6, metalness: 0.4
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a, roughness: 0.95, metalness: 0.05
  });

  // main body shell (long tapered nose)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 8), bodyMat);
  nose.rotation.z = Math.PI / 2;
  nose.position.set(1.6, 0, 0);
  car.add(nose);

  const monocoque = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.7), bodyMat);
  monocoque.position.set(0.2, 0, 0);
  car.add(monocoque);

  const sidepods = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.4), bodyMat);
  sidepods.position.set(-0.3, -0.05, 0);
  car.add(sidepods);

  const engineCover = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.55), bodyMat);
  engineCover.position.set(-0.6, 0.25, 0);
  car.add(engineCover);

  const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.4), bodyMat);
  airbox.position.set(0.3, 0.35, 0);
  car.add(airbox);

  // halo
  const haloShape = new THREE.TorusGeometry(0.38, 0.04, 8, 24, Math.PI);
  const halo = new THREE.Mesh(haloShape, darkMat);
  halo.position.set(0.45, 0.35, 0);
  halo.rotation.y = Math.PI / 2;
  halo.rotation.x = Math.PI;
  car.add(halo);

  // cockpit opening
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), darkMat);
  cockpit.position.set(0.5, 0.18, 0);
  cockpit.rotation.x = Math.PI;
  car.add(cockpit);

  // front wing
  const frontWing = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 1.8), bodyMat);
  frontWing.position.set(2.0, -0.18, 0);
  car.add(frontWing);
  const fwEndL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.04), bodyMat);
  fwEndL.position.set(2.0, -0.1, 0.88);
  car.add(fwEndL);
  const fwEndR = fwEndL.clone(); fwEndR.position.z = -0.88; car.add(fwEndR);

  // rear wing
  const rwUpright1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), darkMat);
  rwUpright1.position.set(-1.4, 0.35, 0.45); car.add(rwUpright1);
  const rwUpright2 = rwUpright1.clone(); rwUpright2.position.z = -0.45; car.add(rwUpright2);
  const rearWing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.1), bodyMat);
  rearWing.position.set(-1.4, 0.6, 0); car.add(rearWing);
  const drs = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.05), accentMat);
  drs.position.set(-1.45, 0.7, 0); car.add(drs);

  // T-cam
  const tcam = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.08), darkMat);
  tcam.position.set(0.5, 0.62, 0); car.add(tcam);

  // wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.32, 24);
  function makeWheel(x, z) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(x, -0.18, z);
    car.add(w);
    // rim
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 16), accentMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, -0.18, z);
    car.add(rim);
    return w;
  }
  makeWheel(1.3, 0.85); makeWheel(1.3, -0.85);
  makeWheel(-1.0, 0.85); makeWheel(-1.0, -0.85);

  // neon emissive vector streaks along bodywork
  const streaks = new THREE.Group();
  car.add(streaks);
  function makeStreak(points) {
    const g = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
    const m = new THREE.LineBasicMaterial({ color: 0xff5b54 });
    return new THREE.Line(g, m);
  }
  streaks.add(makeStreak([[2.1,-0.15,0.7],[1.2,-0.05,0.45],[0,0.1,0.4],[-1.3,0.3,0.4]]));
  streaks.add(makeStreak([[2.1,-0.15,-0.7],[1.2,-0.05,-0.45],[0,0.1,-0.4],[-1.3,0.3,-0.4]]));
  streaks.add(makeStreak([[0.5,0.55,0.2],[-0.4,0.45,0.2],[-1.3,0.55,0.2]]));

  car.position.y = 0.2;
  car.scale.set(1.0, 1.0, 1.0);

  // ---------- Wind tunnel particles ----------
  const PARTICLE_COUNT = 2400;
  const particles = new Float32Array(PARTICLE_COUNT * 3);
  const particleSpeeds = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles[i*3] = (Math.random() - 0.5) * 14;
    particles[i*3+1] = (Math.random() - 0.5) * 4;
    particles[i*3+2] = (Math.random() - 0.5) * 16;
    particleSpeeds[i] = 0.04 + Math.random() * 0.12;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(particles, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xff5b54, size: 0.04, transparent: true, opacity: 0.0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  // ---------- Hotspots (3D positions, DOM-projected) ----------
  const hotspots3D = [
    { id: "front-wing", pos: new THREE.Vector3(2.1, -0.1, 0), title: "Front Wing",
      kicker: "AERO COMPONENT",
      body: "Five-element carbon-fibre front wing generating ~320kg of downforce at 250 km/h. Endplates manage tyre wake turbulence and feed clean air to the floor." },
    { id: "engine", pos: new THREE.Vector3(-0.6, 0.55, 0), title: "Power Unit",
      kicker: "POWER UNIT",
      body: "1.6L V6 turbo-hybrid with 350kW electric deployment. Sustainable E-fuel, 50/50 power split per 2026 regulations, ~1010hp combined output." },
    { id: "drs", pos: new THREE.Vector3(-1.45, 0.7, 0), title: "Rear DRS Wing",
      kicker: "DRAG REDUCTION",
      body: "Active rear flap opens in DRS zones, reducing drag by ~12% and adding up to 15 km/h on the straights. Hydraulically actuated." }
  ];

  // ---------- Carousel objects (team ring) ----------
  const carousel = new THREE.Group();
  carousel.position.y = 0.4;
  carousel.visible = false;
  scene.add(carousel);
  const carouselTokens = TEAMS.map((team, i) => {
    const geo = new THREE.BoxGeometry(0.8, 0.05, 0.4);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(team.accent),
      emissive: new THREE.Color(team.accent),
      emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.3
    });
    const m = new THREE.Mesh(geo, mat);
    const angle = (i / TEAMS.length) * Math.PI * 2;
    const radius = 3.5;
    m.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    m.lookAt(0, 0, 0);
    carousel.add(m);
    return m;
  });

  // ---------- state ----------
  let windMode = false;
  let activeTeam = TEAMS[0];

  // camera presets
  const PRESETS = {
    home:    { pos: [0, 1.6, 9], look: [0, 0.4, 0] },
    teams:   { pos: [0, 4.5, 8], look: [0, 0.4, 0] },
    team:    { pos: [4.5, 1.8, 5.5], look: [0, 0.3, 0] },
    history: { pos: [0, 0.8, 14], look: [0, 0.4, 0] },
    leaderboard: { pos: [0, 1.0, 12], look: [0, 0.4, 0] }
  };
  const lookTarget = new THREE.Vector3(0, 0.4, 0);

  function setCamera(preset, duration = 1.6) {
    const p = PRESETS[preset] || PRESETS.home;
    gsap.killTweensOf([camera.position, lookTarget]);
    gsap.to(camera.position, {
      x: p.pos[0], y: p.pos[1], z: p.pos[2],
      duration, ease: "power3.inOut"
    });
    gsap.to(lookTarget, {
      x: p.look[0], y: p.look[1], z: p.look[2],
      duration, ease: "power3.inOut"
    });
  }

  function setCarTheme(team) {
    activeTeam = team;
    bodyMat.color.set(team.accent);
    accentMat.color.set(team.accent2);
    accentMat.emissive.set(team.accent2);
    streaks.children.forEach(line => line.material.color.set(team.accent2));
    rim.color.set(team.accent);
    accentLight.color.set(team.accent);
    pMat.color.set(team.accent2);
  }

  // ---------- carousel interaction state ----------
  let carouselTargetRot = 0;
  let carouselRot = 0;
  let dragStart = null;
  let dragStartRot = 0;
  let isDragging = false;
  let lastDragX = 0;
  let lastDragTime = 0;

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragStart = e.clientX;
    dragStartRot = carouselTargetRot;
    lastDragX = e.clientX;
    lastDragTime = performance.now();
  });
  window.addEventListener("pointerup", () => { isDragging = false; engine.rev(0); });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    if (views.current === "teams") {
      carouselTargetRot = dragStartRot + (e.clientX - dragStart) * 0.005;
    } else if (views.current === "team") {
      // rotate the car
      const dx = e.clientX - lastDragX;
      const now = performance.now();
      const dt = Math.max(now - lastDragTime, 16);
      car.rotation.y -= dx * 0.005;
      // engine RPM based on drag speed
      const speed = Math.min(Math.abs(dx) / dt * 50, 1);
      engine.rev(speed);
    }
    lastDragX = e.clientX;
    lastDragTime = performance.now();
  });

  // wheel/scroll on teams view also rotates ring
  window.addEventListener("wheel", (e) => {
    if (views.current !== "teams") return;
    carouselTargetRot += e.deltaY * 0.002;
  }, { passive: true });

  // keyboard
  window.addEventListener("keydown", (e) => {
    if (views.current === "teams") {
      if (e.key === "ArrowRight") carouselTargetRot += Math.PI * 2 / TEAMS.length;
      if (e.key === "ArrowLeft")  carouselTargetRot -= Math.PI * 2 / TEAMS.length;
    }
  });

  document.getElementById("ring-prev").addEventListener("click", () => carouselTargetRot -= Math.PI * 2 / TEAMS.length);
  document.getElementById("ring-next").addEventListener("click", () => carouselTargetRot += Math.PI * 2 / TEAMS.length);

  // raycaster for selecting carousel tokens
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  canvas.addEventListener("click", (e) => {
    if (views.current !== "teams") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(carouselTokens);
    if (hits.length) {
      const idx = carouselTokens.indexOf(hits[0].object);
      selectTeamByIndex(idx);
    }
  });

  function selectTeamByIndex(idx) {
    const team = TEAMS[idx];
    applyTheme(team);
    setCarTheme(team);
    renderTeamView(team);
    // cinematic zoom into the chassis
    gsap.to(camera.position, { x: 2, y: 1.4, z: 6, duration: 0.6, ease: "power3.in" });
    setTimeout(() => {
      views.go("team");
    }, 500);
  }

  // wind tunnel toggle
  function setWindMode(on) {
    windMode = on;
    document.getElementById("wind-toggle").classList.toggle("active", on);
    gsap.to(pMat, { opacity: on ? 0.85 : 0.0, duration: 0.6 });
    // car becomes wireframe in wind mode
    bodyMat.wireframe = on;
    accentMat.wireframe = on;
  }
  document.getElementById("wind-toggle").addEventListener("click", () => setWindMode(!windMode));

  // hotspot DOM
  const hsContainer = document.getElementById("hotspots");
  const hsPanel = document.getElementById("hotspot-panel");
  const hsTitle = document.getElementById("hs-title");
  const hsBody = document.getElementById("hs-body");
  const hsKicker = document.getElementById("hs-kicker");
  const hsClose = document.getElementById("hs-close");
  hsClose.addEventListener("click", () => {
    hsPanel.classList.remove("open");
    setCamera("team", 1.2);
  });
  const hsDOM = hotspots3D.map(h => {
    const el = document.createElement("div");
    el.className = "hotspot";
    el.innerHTML = '<span class="dot"></span>';
    el.addEventListener("click", () => {
      hsTitle.textContent = h.title;
      hsBody.textContent = h.body;
      hsKicker.textContent = h.kicker;
      hsPanel.classList.add("open");
      // camera close-up
      const target = h.pos.clone().multiplyScalar(1).add(new THREE.Vector3(1.5, 0.8, 1.5));
      gsap.killTweensOf([camera.position, lookTarget]);
      gsap.to(camera.position, { x: target.x, y: target.y, z: target.z, duration: 1.4, ease: "power3.inOut" });
      gsap.to(lookTarget, { x: h.pos.x, y: h.pos.y, z: h.pos.z, duration: 1.4, ease: "power3.inOut" });
    });
    hsContainer.appendChild(el);
    return el;
  });

  // ---------- animation loop ----------
  const tmpV = new THREE.Vector3();
  function animate() {
    requestAnimationFrame(animate);

    // carousel smoothing
    carouselRot += (carouselTargetRot - carouselRot) * 0.08;
    if (carousel.visible) carousel.rotation.y = carouselRot;

    // idle car rotation when not dragging on home view
    if (views.current === "home") car.rotation.y += 0.003;

    // wind particles flowing
    if (windMode) {
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        arr[i*3+2] -= particleSpeeds[i] * 1.6;
        // curve up and over the car when near it
        const x = arr[i*3], y = arr[i*3+1], z = arr[i*3+2];
        if (Math.abs(x) < 2.2 && Math.abs(z) < 1.5) {
          arr[i*3+1] += 0.01 * (1.2 - Math.abs(z));
        }
        if (z < -8) {
          arr[i*3] = (Math.random() - 0.5) * 14;
          arr[i*3+1] = (Math.random() - 0.5) * 4;
          arr[i*3+2] = 8 + Math.random() * 2;
        } else {
          // gentle gravity back
          if (y > -0.5) arr[i*3+1] -= 0.002;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
    }

    camera.lookAt(lookTarget);

    // project hotspots to screen
    if (views.current === "team") {
      hotspots3D.forEach((h, i) => {
        tmpV.copy(h.pos).applyMatrix4(car.matrixWorld);
        tmpV.project(camera);
        const x = (tmpV.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
        const el = hsDOM[i];
        const visible = tmpV.z < 1;
        el.style.display = visible ? "block" : "none";
        el.style.left = x + "px";
        el.style.top = y + "px";
      });
    } else {
      hsDOM.forEach(el => el.style.display = "none");
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------- route reactions ----------
  function onRouteChange(route) {
    // hide hotspot panel on leave
    if (route !== "team") hsPanel.classList.remove("open");

    if (route === "home") {
      carousel.visible = false;
      car.visible = true;
      gsap.to(car.position, { x: 0, y: 0.2, z: 0, duration: 1.2, ease: "power3.inOut" });
      gsap.to(car.rotation, { x: 0, z: 0, duration: 1.2, ease: "power3.inOut" });
      setCamera("home", 1.6);
    } else if (route === "teams") {
      carousel.visible = true;
      car.visible = false;
      setCamera("teams", 1.4);
    } else if (route === "team") {
      carousel.visible = false;
      car.visible = true;
      gsap.fromTo(car.position, { y: -1, z: -2 }, { y: 0.2, z: 0, duration: 1.4, ease: "power3.out" });
      setCamera("team", 1.6);
    } else if (route === "history") {
      car.visible = true;
      carousel.visible = false;
      setCamera("history", 1.6);
      renderTimeline();
    } else if (route === "leaderboard") {
      car.visible = true;
      carousel.visible = false;
      setCamera("leaderboard", 1.6);
      renderLeaderboard();
    }
  }

  return {
    onRouteChange,
    setCarTheme,
    selectTeamByIndex,
    setWindMode
  };
})();

/* ===========================================================
   PANEL RENDERERS
   =========================================================== */

function renderTeamView(team) {
  const car = team.cars[0];
  document.getElementById("team-logo").textContent = team.logo;
  document.getElementById("team-name").textContent = team.name;
  document.getElementById("team-country").textContent = team.country;
  document.getElementById("car-name").textContent = car.name;
  document.getElementById("car-year").textContent = car.year;

  // drivers
  const dWrap = document.getElementById("drivers");
  dWrap.innerHTML = "";
  team.drivers.forEach(d => {
    const el = document.createElement("div");
    el.className = "driver";
    el.innerHTML = `
      <img class="driver-photo" src="${driverPhotoFor(d, team.accent)}" alt="${d.name}" />
      <div class="d-meta">
        <span class="d-name">${d.name}</span>
        <span class="d-num">#${d.number}</span>
      </div>`;
    dWrap.appendChild(el);
  });

  // specs bars
  const barsEl = document.getElementById("spec-bars");
  barsEl.innerHTML = "";
  const specMap = [
    { key: "topSpeed", label: "Top Speed", suffix: "km/h", max: 400 },
    { key: "power", label: "Power", suffix: "hp", max: 1100 },
    { key: "downforce", label: "Downforce", suffix: "%", max: 100 },
    { key: "aero", label: "Aero Eff.", suffix: "%", max: 100 },
    { key: "weight", label: "Weight", suffix: "kg", max: 900 },
    { key: "reliability", label: "Reliability", suffix: "%", max: 100 }
  ];
  specMap.forEach(s => {
    const v = car.specs[s.key];
    const pct = Math.min(100, (v / s.max) * 100);
    const row = document.createElement("div");
    row.className = "bar";
    row.innerHTML = `
      <div class="bar-top"><span>${s.label}</span><b data-spec="${s.key}" data-suffix="${s.suffix}">${v} ${s.suffix}</b></div>
      <div class="bar-track"><div class="bar-fill" style="width:0%"></div></div>`;
    barsEl.appendChild(row);
    requestAnimationFrame(() => row.querySelector(".bar-fill").style.width = pct + "%");
  });

  // history expandable
  const hb = document.getElementById("history-body");
  hb.textContent = car.history;
  hb.classList.remove("open");
}

document.getElementById("history-toggle").addEventListener("click", () => {
  document.getElementById("history-body").classList.toggle("open");
});

/* timeline */
function renderTimeline() {
  const tl = document.getElementById("timeline");
  if (tl.dataset.rendered) return;
  tl.dataset.rendered = "1";
  HISTORY.forEach(h => {
    const el = document.createElement("div");
    el.className = "tl-item";
    el.innerHTML = `<div class="tl-year">${h.year}</div>
      <div class="tl-title">${h.title}</div>
      <div class="tl-body">${h.body}</div>`;
    tl.appendChild(el);
  });
  gsap.to(".tl-item", { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: "power2.out" });
}

/* leaderboard */
let lbSort = "points";
function renderLeaderboard() {
  const wrap = document.getElementById("lb");
  wrap.innerHTML = "";
  const sorted = [...TEAMS].sort((a, b) => {
    if (lbSort === "points") return b.points - a.points;
    if (lbSort === "wins")   return b.wins - a.wins;
    if (lbSort === "topSpeed") return b.cars[0].specs.topSpeed - a.cars[0].specs.topSpeed;
    return 0;
  });
  sorted.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "lb-row";
    row.style.setProperty("--row-accent", t.accent);
    row.innerHTML = `
      <div class="lb-rank">${String(i+1).padStart(2,"0")}</div>
      <div class="lb-team"><span style="color:${t.accent}">${t.logo}</span> ${t.name}</div>
      <div class="lb-num">${t.points} PTS</div>
      <div class="lb-num">${t.wins} WINS</div>
      <div class="lb-num">${t.cars[0].specs.topSpeed} KM/H</div>`;
    wrap.appendChild(row);
  });
  gsap.from(".lb-row", { opacity: 0, y: 20, stagger: 0.05, duration: 0.5, ease: "power2.out" });
}
document.querySelectorAll("[data-sort]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-sort]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    lbSort = btn.dataset.sort;
    renderLeaderboard();
  });
});

/* ===========================================================
   TEAM CAROUSEL (DOM cards floating in a ring)
   =========================================================== */

function buildCarouselCards() {
  const ring = document.getElementById("carousel-ring");
  ring.innerHTML = "";
  const radius = 460;
  TEAMS.forEach((team, i) => {
    const card = document.createElement("div");
    card.className = "team-card";
    card.style.setProperty("--card-accent", team.accent);
    card.style.setProperty("--card-accent-glow", `rgba(${team.accentGlow},0.55)`);
    const angle = (i / TEAMS.length) * 360;
    card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
    card.innerHTML = `
      <div class="tc-top">
        <div class="tc-num">${String(i+1).padStart(2,"0")} / ${TEAMS.length}</div>
        <div class="tc-num">${team.country}</div>
      </div>
      <div class="tc-logo">${team.logo}</div>
      <div>
        <div class="tc-name">${team.name.toUpperCase()}</div>
        <div class="tc-sub">${team.cars[0].name} • ${team.cars[0].year}</div>
        <div class="tc-bar"></div>
      </div>`;
    card.addEventListener("click", () => sceneController.selectTeamByIndex(i));
    ring.appendChild(card);
  });
}
buildCarouselCards();

/* rotate DOM ring in sync with 3D carousel (subtle parallax) */
const ringEl = document.getElementById("carousel-ring");
let ringRot = 0, ringTarget = 0;
document.getElementById("ring-next").addEventListener("click", () => ringTarget -= 360 / TEAMS.length);
document.getElementById("ring-prev").addEventListener("click", () => ringTarget += 360 / TEAMS.length);
let dragX = null, dragRot = 0;
ringEl.parentElement.addEventListener("pointerdown", (e) => { dragX = e.clientX; dragRot = ringTarget; });
window.addEventListener("pointerup", () => { dragX = null; });
window.addEventListener("pointermove", (e) => {
  if (dragX == null) return;
  if (views.current !== "teams") return;
  ringTarget = dragRot + (e.clientX - dragX) * 0.35;
});
window.addEventListener("wheel", (e) => {
  if (views.current !== "teams") return;
  ringTarget += e.deltaY * 0.15;
}, { passive: true });

function ringAnim() {
  ringRot += (ringTarget - ringRot) * 0.08;
  ringEl.style.transform = `translate(-50%,-50%) rotateY(${ringRot}deg)`;
  requestAnimationFrame(ringAnim);
}
ringAnim();

/* ===========================================================
   HUD — fake live telemetry feed
   =========================================================== */

const hud = {
  rpm: document.getElementById("hud-rpm"),
  spd: document.getElementById("hud-spd"),
  tyre: document.getElementById("hud-tyre"),
  ers: document.getElementById("hud-ers")
};
setInterval(() => {
  const baseRpm = 11000 + Math.random() * 1500;
  const spd = 220 + Math.random() * 110;
  const tyre = 98 + Math.random() * 6;
  const ers = 60 + Math.random() * 40;
  hud.rpm.textContent  = Math.round(baseRpm).toString().padStart(5,"0");
  hud.spd.textContent  = Math.round(spd).toString().padStart(3,"0");
  hud.tyre.textContent = tyre.toFixed(1);
  hud.ers.textContent  = Math.round(ers).toString().padStart(2,"0");

  // spec value flicker for team view
  document.querySelectorAll("[data-spec]").forEach(el => {
    const key = el.dataset.spec;
    const suffix = el.dataset.suffix;
    const base = parseFloat(el.textContent);
    if (Number.isNaN(base)) return;
    const delta = (Math.random() - 0.5) * (key === "topSpeed" ? 3 : key === "power" ? 5 : 1.2);
    const v = Math.max(0, base + delta);
    el.textContent = (Number.isInteger(base) ? Math.round(v) : v.toFixed(1)) + " " + suffix;
  });
}, 600);

/* ===========================================================
   AUTH / PROFILE DRAWER (localStorage only)
   =========================================================== */

const drawer = document.getElementById("drawer");
const drawerBack = document.getElementById("drawer-backdrop");
document.getElementById("profile-btn").addEventListener("click", () => openDrawer());
document.getElementById("drawer-close").addEventListener("click", () => closeDrawer());
drawerBack.addEventListener("click", () => closeDrawer());

function openDrawer() {
  drawer.classList.add("open");
  drawerBack.classList.add("open");
}
function closeDrawer() {
  drawer.classList.remove("open");
  drawerBack.classList.remove("open");
}

// tabs
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("login-form").classList.toggle("hidden", tab.dataset.tab !== "login");
    document.getElementById("signup-form").classList.toggle("hidden", tab.dataset.tab !== "signup");
  });
});

// populate signup team select
const sel = document.getElementById("signup-team");
TEAMS.forEach(t => {
  const o = document.createElement("option");
  o.value = t.id; o.textContent = t.name;
  sel.appendChild(o);
});

function setProfileStatus() {
  const u = JSON.parse(localStorage.getItem("f1_user") || "null");
  const el = document.getElementById("profile-status");
  if (!u) { el.innerHTML = "Not signed in. Continue as guest to keep your favorite team theme."; return; }
  el.innerHTML = `Signed in as <b>${u.name}</b>${u.favoriteTeam ? ` — favorite: <b>${u.favoriteTeam}</b>` : ""}.
    <br/><br/><button class="ghost-btn full" id="logout-btn">LOG OUT</button>`;
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("f1_user");
    setProfileStatus();
  });
}
setProfileStatus();

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputs = e.target.querySelectorAll("input");
  const user = { name: inputs[0].value.split("@")[0], email: inputs[0].value };
  localStorage.setItem("f1_user", JSON.stringify(user));
  setProfileStatus();
});

document.getElementById("signup-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputs = e.target.querySelectorAll("input");
  const teamId = sel.value;
  const team = TEAMS.find(t => t.id === teamId);
  const user = { name: inputs[0].value, email: inputs[1].value, favoriteTeam: team.name, favoriteTeamId: teamId };
  localStorage.setItem("f1_user", JSON.stringify(user));
  applyTheme(team);
  sceneController.setCarTheme(team);
  setProfileStatus();
});

document.getElementById("guest-btn").addEventListener("click", () => {
  localStorage.setItem("f1_user", JSON.stringify({ name: "Guest", guest: true }));
  setProfileStatus();
});

// boot: re-apply favorite team
(function bootTheme() {
  const u = JSON.parse(localStorage.getItem("f1_user") || "null");
  if (u && u.favoriteTeamId) {
    const team = TEAMS.find(t => t.id === u.favoriteTeamId);
    if (team) { applyTheme(team); sceneController.setCarTheme(team); }
  }
})();

/* ===========================================================
   ENTER button + initial route
   =========================================================== */

document.getElementById("enter-btn").addEventListener("click", () => {
  engine.init();
  if (engine.ctx && engine.ctx.state === "suspended") engine.ctx.resume();
  engine.rev(0.7);
  setTimeout(() => engine.rev(0), 900);
  // cinematic camera sweep around the car, then to teams
  gsap.to({}, { duration: 1.2, onComplete: () => views.go("teams") });
});

views.go("home", { force: true });
