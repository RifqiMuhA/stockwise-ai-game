import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createSmoothFloorTexture() {
  const s = 1024;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#E4DED4';
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,253,249,0.18)' : 'rgba(120,110,98,0.04)';
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }

  const step = s / 4;
  ctx.strokeStyle = 'rgba(135, 124, 110, 0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, s);
    ctx.moveTo(0, p);
    ctx.lineTo(s, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = 8;
  return tex;
}

function createCartonTextures() {
  const topC = document.createElement('canvas');
  topC.width = 512;
  topC.height = 512;
  const tctx = topC.getContext('2d');

  tctx.fillStyle = '#D7B58E';
  tctx.fillRect(0, 0, 512, 512);

  tctx.strokeStyle = 'rgba(92, 66, 40, 0.18)';
  tctx.lineWidth = 5;
  tctx.strokeRect(20, 20, 472, 472);
  tctx.beginPath();
  tctx.moveTo(20, 256);
  tctx.lineTo(492, 256);
  tctx.stroke();

  tctx.fillStyle = '#C67B5C';
  tctx.fillRect(220, 0, 72, 512);

  tctx.fillStyle = '#FAF7F2';
  tctx.beginPath();
  tctx.roundRect(334, 342, 122, 110, 16);
  tctx.fill();

  tctx.fillStyle = '#333942';
  for (let x = 352; x < 438; x += 9) {
    tctx.fillRect(x, 364, x % 2 === 0 ? 4 : 2.5, 44);
  }
  tctx.fillStyle = '#C67B5C';
  tctx.fillRect(352, 420, 86, 10);

  const sideC = document.createElement('canvas');
  sideC.width = 256;
  sideC.height = 256;
  const sctx = sideC.getContext('2d');
  sctx.fillStyle = '#D0AD84';
  sctx.fillRect(0, 0, 256, 256);

  sctx.fillStyle = '#C67B5C';
  sctx.fillRect(106, 0, 44, 78);

  const topTex = new THREE.CanvasTexture(topC);
  topTex.colorSpace = THREE.SRGBColorSpace;
  topTex.anisotropy = 8;

  const sideTex = new THREE.CanvasTexture(sideC);
  sideTex.colorSpace = THREE.SRGBColorSpace;
  sideTex.anisotropy = 8;

  return { topTex, sideTex };
}

function createBinBadgeTexture(letter, accentHex) {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, s, s);

  ctx.fillStyle = '#FAF7F2';
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 108, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#2B3038';
  ctx.font = '900 124px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, s / 2, s / 2 + 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWindStreamTexture() {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(24, 0, w - 24, 0);
  grad.addColorStop(0.0, 'rgba(91, 132, 162, 0.0)');
  grad.addColorStop(0.2, 'rgba(91, 132, 162, 0.55)');
  grad.addColorStop(0.65, 'rgba(72, 116, 150, 0.92)');
  grad.addColorStop(0.92, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');

  ctx.strokeStyle = grad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(28, 72);
  ctx.bezierCurveTo(150, 32, 310, 96, 456, 54);
  ctx.stroke();

  ctx.lineWidth = 7;
  const grad2 = ctx.createLinearGradient(80, 0, w - 50, 0);
  grad2.addColorStop(0.0, 'rgba(91, 132, 162, 0.0)');
  grad2.addColorStop(0.5, 'rgba(91, 132, 162, 0.55)');
  grad2.addColorStop(1.0, 'rgba(91, 132, 162, 0.0)');
  ctx.strokeStyle = grad2;
  ctx.beginPath();
  ctx.moveTo(90, 94);
  ctx.bezierCurveTo(210, 66, 330, 110, 430, 82);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWindsockTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const bands = ['#C87355', '#FAF7F2', '#C87355', '#FAF7F2', '#C87355'];
  const bh = 256 / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bh, 256, bh + 1);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLampHaloTexture() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(s / 2, s / 2, 12, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, 'rgba(255, 252, 230, 1.0)');
  g.addColorStop(0.22, 'rgba(251, 191, 36, 0.88)');
  g.addColorStop(0.52, 'rgba(245, 158, 11, 0.36)');
  g.addColorStop(0.80, 'rgba(245, 158, 11, 0.08)');
  g.addColorStop(1.0, 'rgba(245, 158, 11, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunburstTexture() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const cx = s / 2;
  const cy = s / 2;

  ctx.save();
  ctx.translate(cx, cy);
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / rays);
    const rg = ctx.createLinearGradient(0, 0, 0, -s * 0.48);
    rg.addColorStop(0.0, 'rgba(254, 243, 199, 0.75)');
    rg.addColorStop(0.45, 'rgba(251, 191, 36, 0.38)');
    rg.addColorStop(1.0, 'rgba(251, 191, 36, 0.0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.lineTo(-26, -s * 0.47);
    ctx.lineTo(26, -s * 0.47);
    ctx.lineTo(8, -32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BIN_DEFS = [
  { idx: 0, letter: 'A', x: -2.65, hex: 0x567a99, cssHex: '#567A99', darkHex: 0x3e5c76 },
  { idx: 1, letter: 'B', x: 0.0, hex: 0x67a387, cssHex: '#67A387', darkHex: 0x4b8067 },
  { idx: 2, letter: 'C', x: 2.65, hex: 0xc67b5c, cssHex: '#C67B5C', darkHex: 0x9e5b40 }
];

export class TossScene3D {
  constructor(canvas, audio) {
    this.canvas = canvas;
    this.audio = audio;

    this.mats = {
      ivory: new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.58, metalness: 0.03 }),
      oatWall: new THREE.MeshStandardMaterial({ color: 0xebe5dc, roughness: 0.78, metalness: 0.02 }),
      warmPanel: new THREE.MeshStandardMaterial({ color: 0xdfd7cb, roughness: 0.75, metalness: 0.03 }),
      smoothCharcoal: new THREE.MeshStandardMaterial({ color: 0x2b3038, roughness: 0.52, metalness: 0.22 }),
      softGraphite: new THREE.MeshStandardMaterial({ color: 0x434a54, roughness: 0.50, metalness: 0.25 }),
      brushedSteel: new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.36, metalness: 0.45 }),
      warmBrass: new THREE.MeshStandardMaterial({ color: 0xcfa04e, roughness: 0.34, metalness: 0.58 }),
      warmOchre: new THREE.MeshStandardMaterial({ color: 0xdca54c, roughness: 0.48, metalness: 0.12 }),
      naturalOak: new THREE.MeshStandardMaterial({ color: 0xd5b38c, roughness: 0.72, metalness: 0.03 }),
      binInnerDark: new THREE.MeshStandardMaterial({ color: 0x1e232b, roughness: 0.9, side: THREE.BackSide })
    };

    this.cartonTextures = createCartonTextures();
    this.windStreamTex = createWindStreamTexture();
    this.windsockTex = createWindsockTexture();
    this.binBadgeTextures = BIN_DEFS.map((b) => createBinBadgeTexture(b.letter, b.cssHex));

    this.power = 0;
    this.targetPower = 0;
    this.wind = 0;
    this.aimAngleDeg = 0;
    this.showAim = false;

    this.binZ = -2.35;
    this.binRadius = 0.80;
    this.rimY = 1.82;

    this.bins = []; // [{ idx, x, root, bodyGroup, rimMat, defaultRimHex, bounce, shake, flashTimer }]
    this.activeParcel = null;
    this.flyingParcel = null;
    this.landedParcels = [];
    this.stackMeshes = [];
    this.energyPulses = [];
    this.confetti = [];
    this.ringRipples = [];
    this.windRibbons = [];
    this.windParticles = [];

    this.lampSurge = 0;
    this.lampSwing = 0;
    this.isLobbyPreview = true;
    this.clock = new THREE.Clock();

    this._initRenderer();
    this._buildEnvironment();
    this._buildHeroLamp();
    this._buildTrashBins('normal');
    this._buildWorkbench();
    this._buildExpressiveWindSystem();
    this._bindResize();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeae4dc);
    this.scene.fog = new THREE.Fog(0xeae4dc, 40, 72);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    this.scene.environmentIntensity = 0.18;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.4, 80);
    this.camera.position.set(0, 5.65, 10.45);
    this.camera.lookAt(0, 1.95, -1.65);
  }

  _enableShadows(obj) {
    obj.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }

  _buildEnvironment() {
    this.hemiLight = new THREE.HemisphereLight(0xfffdf9, 0xbab0a2, 0.96);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffaf2, 0.92);
    this.sunLight.position.set(-7, 15, 9);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -12;
    this.sunLight.shadow.camera.right = 12;
    this.sunLight.shadow.camera.top = 12;
    this.sunLight.shadow.camera.bottom = -12;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 34;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshStandardMaterial({ map: createSmoothFloorTexture(), roughness: 0.84, metalness: 0.01 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle Colored Floor Mats under each of the 3 Trash Bins
    BIN_DEFS.forEach((bd) => {
      const matPad = new THREE.Mesh(
        new THREE.CircleGeometry(1.18, 32),
        new THREE.MeshBasicMaterial({ color: bd.hex, transparent: true, opacity: 0.13 })
      );
      matPad.rotation.x = -Math.PI / 2;
      matPad.position.set(bd.x, 0.012, this.binZ);
      this.scene.add(matPad);
    });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 12, 0.5), this.mats.oatWall);
    backWall.position.set(0, 6.0, -8.8);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const dadoWall = new THREE.Mesh(new THREE.BoxGeometry(36, 2.4, 0.56), this.mats.warmPanel);
    dadoWall.position.set(0, 1.2, -8.78);
    dadoWall.receiveShadow = true;
    this.scene.add(dadoWall);

    const revealStrip = new THREE.Mesh(new THREE.BoxGeometry(36, 0.07, 0.58), this.mats.smoothCharcoal);
    revealStrip.position.set(0, 2.42, -8.76);
    this.scene.add(revealStrip);

    // Soft Background Shelves
    const shelfBoxMats = [
      new THREE.MeshStandardMaterial({ color: 0xd6bfa3, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0xb4c2cc, roughness: 0.80 }),
      new THREE.MeshStandardMaterial({ color: 0xd2aba0, roughness: 0.80 })
    ];

    [-7.6, 7.6].forEach((rx, sideIdx) => {
      const rack = new THREE.Group();
      rack.position.set(rx, 0, -6.6);
      rack.rotation.y = sideIdx === 0 ? 0.14 : -0.14;

      [-1.55, 1.55].forEach((px) => {
        [-0.48, 0.48].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 4.6, 0.11), this.mats.softGraphite);
          post.position.set(px, 2.3, pz);
          rack.add(post);
        });
      });

      [1.15, 2.55, 3.95].forEach((sy, tier) => {
        [-0.46, 0.46].forEach((sz) => {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.10, 0.08), this.mats.naturalOak);
          beam.position.set(0, sy, sz);
          rack.add(beam);
        });

        [-0.92, 0.04, 0.95].forEach((bx, bi) => {
          if ((tier + bi + sideIdx) % 4 === 3) return;
          const h = 0.65 + ((tier + bi) % 2) * 0.16;
          const b = new THREE.Mesh(
            new RoundedBoxGeometry(0.78, h, 0.80, 3, 0.05),
            shelfBoxMats[(tier + bi) % shelfBoxMats.length]
          );
          b.position.set(bx, sy + 0.05 + h / 2, 0);
          rack.add(b);
        });
      });

      this._enableShadows(rack);
      this.scene.add(rack);
    });
  }

  _buildHeroLamp() {
    const group = new THREE.Group();
    group.position.set(0, 0, -6.4);

    this.meterBars = [];
    [-2.55, 2.55].forEach((x) => {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.26, 7.5, 0.26, 3, 0.04), this.mats.smoothCharcoal);
      col.position.set(x, 3.75, 0);
      group.add(col);

      const foot = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.14, 0.58, 3, 0.04), this.mats.softGraphite);
      foot.position.set(x, 0.07, 0);
      group.add(foot);

      const segs = [];
      for (let i = 0; i < 6; i++) {
        const smat = new THREE.MeshStandardMaterial({
          color: 0x3b424d,
          emissive: 0xe5a93c,
          emissiveIntensity: 0,
          roughness: 0.35
        });
        const seg = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.52, 0.08, 2, 0.02), smat);
        seg.position.set(x, 2.35 + i * 0.74, 0.15);
        group.add(seg);
        segs.push(smat);
      }
      this.meterBars.push(segs);
    });

    const topBeam = new THREE.Mesh(new RoundedBoxGeometry(5.5, 0.28, 0.32, 3, 0.04), this.mats.smoothCharcoal);
    topBeam.position.set(0, 7.5, 0);
    group.add(topBeam);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.08, 44), this.mats.smoothCharcoal);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(0, 5.35, -0.22);
    group.add(disc);

    this.medallionRimMat = new THREE.MeshStandardMaterial({
      color: 0x7c6a4c,
      emissive: 0xf59e0b,
      emissiveIntensity: 0,
      roughness: 0.34,
      metalness: 0.55
    });
    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(1.54, 0.055, 12, 44), this.medallionRimMat);
    brassRim.position.set(0, 5.35, -0.17);
    group.add(brassRim);

    this.sunburstMat = new THREE.MeshBasicMaterial({
      map: createSunburstTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.sunburstMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), this.sunburstMat);
    this.sunburstMesh.position.set(0, 5.25, 0.30);
    group.add(this.sunburstMesh);

    this.haloMat = new THREE.MeshBasicMaterial({
      map: createLampHaloTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.haloMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 4.0), this.haloMat);
    this.haloMesh.position.set(0, 5.25, 0.36);
    group.add(this.haloMesh);

    this.lampPendant = new THREE.Group();
    this.lampPendant.position.set(0, 7.12, 0.22);
    group.add(this.lampPendant);
    const pendant = this.lampPendant;

    const shadePts = [
      new THREE.Vector2(0.10, 0),
      new THREE.Vector2(0.34, -0.08),
      new THREE.Vector2(0.84, -0.32),
      new THREE.Vector2(0.96, -0.45),
      new THREE.Vector2(0.90, -0.48),
      new THREE.Vector2(0.28, -0.12)
    ];
    const shade = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 28), this.mats.smoothCharcoal);
    shade.position.y = -0.30;
    pendant.add(shade);

    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.28, 18), this.mats.warmBrass);
    socket.position.y = -0.65;
    pendant.add(socket);

    const bulbPts = [
      new THREE.Vector2(0.20, 0),
      new THREE.Vector2(0.26, -0.20),
      new THREE.Vector2(0.48, -0.52),
      new THREE.Vector2(0.68, -0.88),
      new THREE.Vector2(0.72, -1.20),
      new THREE.Vector2(0.62, -1.50),
      new THREE.Vector2(0.40, -1.74),
      new THREE.Vector2(0.15, -1.86),
      new THREE.Vector2(0, -1.89)
    ];
    this.bulbGlassMat = new THREE.MeshStandardMaterial({
      color: 0x282d36,
      emissive: 0xf59e0b,
      emissiveIntensity: 0,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.55
    });
    const glassBulb = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 32), this.bulbGlassMat);
    glassBulb.position.y = -0.78;
    pendant.add(glassBulb);

    const fPts = [];
    for (let i = 0; i <= 52; i++) {
      const t = i / 52;
      const ang = (t - 0.5) * Math.PI * 1.3;
      const ax = Math.sin(ang) * 0.30;
      const ay = -1.52 - Math.cos(ang) * 0.34;
      const ca = t * 5.5 * Math.PI * 2;
      fPts.push(new THREE.Vector3(ax + Math.cos(ca) * 0.024, ay + Math.sin(ca) * 0.046, Math.sin(ca) * 0.046));
    }
    this.filamentMat = new THREE.MeshStandardMaterial({
      color: 0x22262e,
      emissive: 0xffb703,
      emissiveIntensity: 0,
      roughness: 0.35
    });
    const filament = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fPts), 56, 0.026, 8, false),
      this.filamentMat
    );
    pendant.add(filament);

    this.coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfff7d6,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.50, 20, 20), this.coreGlowMat);
    this.coreGlow.position.y = -1.72;
    pendant.add(this.coreGlow);

    this.lampShockMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.lampShockRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.08, 40), this.lampShockMat);
    this.lampShockRing.position.set(0, 5.25, 0.35);
    group.add(this.lampShockRing);
    this.lampShockLife = 0;

    this.bulbLight = new THREE.PointLight(0xffb703, 0, 26, 1.35);
    this.bulbLight.position.set(0, -1.8, 0.45);
    pendant.add(this.bulbLight);

    this._enableShadows(group);
    glassBulb.castShadow = false;
    filament.castShadow = false;
    this.coreGlow.castShadow = false;
    this.sunburstMesh.castShadow = false;
    this.haloMesh.castShadow = false;
    this.lampShockRing.castShadow = false;
    this.scene.add(group);

    // 3 Power Conduits connecting Bin A, Bin B, and Bin C to the Gantry!
    this.binConduitCurves = BIN_DEFS.map((bd) => {
      const pillarX = bd.x < -0.5 ? -2.55 : bd.x > 0.5 ? 2.55 : 2.55;
      const topTargetX = bd.x < -0.5 ? -0.22 : 0.22;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bd.x, 0.14, this.binZ - 0.5),
        new THREE.Vector3(pillarX * 0.85, 0.10, -4.7),
        new THREE.Vector3(pillarX, 0.10, -6.28),
        new THREE.Vector3(pillarX, 7.38, -6.28),
        new THREE.Vector3(topTargetX, 7.22, -6.15)
      ]);
      const cMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.036, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xb6afa4, roughness: 0.65 })
      );
      this.scene.add(cMesh);
      return curve;
    });
  }

  // 3 SCULPTED ARCHITECTURAL TRASH BINS (Tong A, Tong B, Tong C)
  _buildTrashBins(difficulty = 'normal') {
    if (!this.binsContainer) {
      this.binsContainer = new THREE.Group();
      this.scene.add(this.binsContainer);
    }
    while (this.binsContainer.children.length > 0) {
      this.binsContainer.remove(this.binsContainer.children[0]);
    }
    this.bins = [];

    const radiusMap = { easy: 0.94, normal: 0.78, hard: 0.65 };
    this.binRadius = radiusMap[difficulty] || radiusMap.normal;

    const topR = this.binRadius;
    const botR = topR * 0.78;
    const binH = 1.68; // base 0.14 -> top rim at rimY = 1.82

    BIN_DEFS.forEach((bd, idx) => {
      const root = new THREE.Group();
      root.position.set(bd.x, 0, this.binZ);
      this.binsContainer.add(root);

      const bodyGroup = new THREE.Group();
      root.add(bodyGroup);

      // Matte Charcoal Rubber Base Collar
      const baseFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(botR + 0.05, botR + 0.08, 0.16, 32),
        this.mats.smoothCharcoal
      );
      baseFoot.position.y = 0.08;
      bodyGroup.add(baseFoot);

      // Outer Tapered Shell
      const shellMat = new THREE.MeshStandardMaterial({
        color: bd.hex,
        roughness: 0.46,
        metalness: 0.10
      });
      const outerShell = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, botR, binH, 32, 1, true),
        shellMat
      );
      outerShell.position.y = 0.14 + binH / 2;
      bodyGroup.add(outerShell);

      // Dark Hollow Inner Liner + Bottom Disc
      const innerLiner = new THREE.Mesh(
        new THREE.CylinderGeometry(topR - 0.03, botR - 0.03, binH - 0.02, 28, 1, true),
        this.mats.binInnerDark
      );
      innerLiner.position.y = 0.15 + binH / 2;
      bodyGroup.add(innerLiner);

      const innerFloor = new THREE.Mesh(
        new THREE.CircleGeometry(botR - 0.03, 24),
        new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.9 })
      );
      innerFloor.rotation.x = -Math.PI / 2;
      innerFloor.position.y = 0.22;
      bodyGroup.add(innerFloor);

      // 10 Subtle Vertical Ribs around Trash Bin Exterior
      const ribMat = new THREE.MeshStandardMaterial({ color: bd.darkHex, roughness: 0.5, metalness: 0.12 });
      const midR = (topR + botR) * 0.5;
      const tiltSlope = Math.atan2(topR - botR, binH);
      for (let r = 0; r < 10; r++) {
        const ang = (r * Math.PI * 2) / 10 + Math.PI / 10;
        // Leave front center clear for the A/B/C emblem!
        if (Math.abs(Math.sin(ang)) < 0.34 && Math.cos(ang) > 0) continue;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.045, binH * 0.86, 0.045), ribMat);
        rib.position.set(Math.sin(ang) * (midR + 0.015), 0.14 + binH / 2, Math.cos(ang) * (midR + 0.015));
        rib.rotation.y = ang;
        rib.rotation.x = -tiltSlope;
        bodyGroup.add(rib);
      }

      // Rolled Top Sensor Rim Collar
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xfaf7f2,
        emissive: bd.hex,
        emissiveIntensity: 0.12,
        roughness: 0.34,
        metalness: 0.18
      });
      const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(topR, 0.055, 12, 36), rimMat);
      rimTorus.rotation.x = Math.PI / 2;
      rimTorus.position.y = this.rimY;
      bodyGroup.add(rimTorus);

      // Front Circular A / B / C Badge Medallion facing camera (+Z)
      const badgeR = 0.40;
      const badgeMesh = new THREE.Mesh(
        new THREE.CircleGeometry(badgeR, 28),
        new THREE.MeshStandardMaterial({
          map: this.binBadgeTextures[idx],
          roughness: 0.45
        })
      );
      badgeMesh.position.set(0, 0.14 + binH * 0.53, midR + 0.045);
      badgeMesh.rotation.x = -tiltSlope;
      bodyGroup.add(badgeMesh);

      this._enableShadows(root);

      this.bins.push({
        idx,
        letter: bd.letter,
        x: bd.x,
        defaultHex: bd.hex,
        root,
        bodyGroup,
        rimMat,
        bounce: 0,
        shake: 0,
        flashTimer: 0
      });
    });
  }

  rebuildBins(difficulty = 'normal') {
    this._buildTrashBins(difficulty);
  }

  _buildWorkbench() {
    const table = new THREE.Group();
    table.position.set(0, 0, 5.15);

    const top = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.18, 1.85, 4, 0.05), this.mats.naturalOak);
    top.position.y = 1.35;
    table.add(top);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.64, 0.025, 32),
      this.mats.smoothCharcoal
    );
    pad.position.set(0, 1.45, 0);
    table.add(pad);

    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(0.53, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: 0xdca54c, transparent: true, opacity: 0.8 })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(0, 1.465, 0);
    table.add(padRing);

    [[-2.35, -0.72], [2.35, -0.72], [-2.35, 0.72], [2.35, 0.72]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.13, 1.32, 0.13, 2, 0.03), this.mats.smoothCharcoal);
      leg.position.set(lx, 0.66, lz);
      table.add(leg);
    });

    this._enableShadows(table);
    this.scene.add(table);

    this.aimPivot = new THREE.Group();
    this.aimPivot.position.set(0, 1.48, 5.15);
    this.scene.add(this.aimPivot);

    const arrowMat = new THREE.MeshBasicMaterial({ color: 0x2b3038, transparent: true, opacity: 0.82 });
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 1.12), arrowMat);
    shaft.rotation.x = -Math.PI / 2;
    shaft.position.set(0, 0.01, -1.02);
    this.aimPivot.add(shaft);

    const headShape = new THREE.Shape();
    headShape.moveTo(0, 0.30);
    headShape.lineTo(-0.20, 0);
    headShape.lineTo(0.20, 0);
    headShape.closePath();
    const head = new THREE.Mesh(new THREE.ShapeGeometry(headShape), arrowMat);
    head.rotation.x = -Math.PI / 2;
    head.position.set(0, 0.01, -1.56);
    this.aimPivot.add(head);
  }

  _buildExpressiveWindSystem() {
    this.fans = {};
    [-1, 1].forEach((side) => {
      const fanGroup = new THREE.Group();
      fanGroup.position.set(side * 5.45, 0, 1.15);
      fanGroup.rotation.y = -side * (Math.PI / 2);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.12, 24), this.mats.smoothCharcoal);
      base.position.y = 0.06;
      fanGroup.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 2.2, 12), this.mats.smoothCharcoal);
      pole.position.y = 1.15;
      fanGroup.add(pole);

      const shroud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.88, 0.88, 0.36, 28, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x3b424c, metalness: 0.3, roughness: 0.45, side: THREE.DoubleSide })
      );
      shroud.rotation.x = Math.PI / 2;
      shroud.position.y = 2.3;
      fanGroup.add(shroud);

      const rimMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.4 });
      const shroudRim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.04, 10, 28), rimMat);
      shroudRim.position.set(0, 2.3, 0.18);
      fanGroup.add(shroudRim);

      const rotor = new THREE.Group();
      rotor.position.set(0, 2.3, 0);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), this.mats.warmOchre);
      rotor.add(hub);

      for (let b = 0; b < 5; b++) {
        const bp = new THREE.Group();
        bp.rotation.z = (b * Math.PI * 2) / 5;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.70, 0.025), this.mats.brushedSteel);
        blade.position.y = 0.42;
        blade.rotation.y = 0.35;
        bp.add(blade);
        rotor.add(bp);
      }
      fanGroup.add(rotor);

      this._enableShadows(fanGroup);
      this.scene.add(fanGroup);
      this.fans[side < 0 ? 'leftFan' : 'rightFan'] = { group: fanGroup, rotor, rimMat };
    });

    // 3D Windsock placed cleanly at (-4.35, 0, -3.55) so it never blocks Left Bin A!
    this.windsockMast = new THREE.Group();
    this.windsockMast.position.set(-4.35, 0, -3.55);
    this.scene.add(this.windsockMast);

    const wsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 16), this.mats.smoothCharcoal);
    wsBase.position.y = 0.05;
    this.windsockMast.add(wsBase);

    const wsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.25, 12), this.mats.smoothCharcoal);
    wsPole.position.y = 1.62;
    this.windsockMast.add(wsPole);

    const wsTopCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), this.mats.warmBrass);
    wsTopCap.position.y = 3.28;
    this.windsockMast.add(wsTopCap);

    this.windsockPivot = new THREE.Group();
    this.windsockPivot.position.set(0, 3.15, 0);
    this.windsockMast.add(this.windsockPivot);

    const sockMat = new THREE.MeshStandardMaterial({
      map: this.windsockTex,
      roughness: 0.72,
      side: THREE.DoubleSide
    });
    this.windsockCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.25, 1.32, 18, 6, true),
      sockMat
    );
    this.windsockCone.position.y = 0.70;
    this.windsockPivot.add(this.windsockCone);

    // Flowing Curved Air-Swoosh Ribbons
    const ribbonGeo = new THREE.PlaneGeometry(2.5, 0.58, 12, 1);
    for (let i = 0; i < 8; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        map: this.windStreamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const rMesh = new THREE.Mesh(ribbonGeo.clone(), rMat);
      rMesh.rotation.x = -0.52;
      const zLane = 2.85 - (i % 4) * 1.15;
      const yLane = 1.55 + Math.floor(i / 4) * 0.85 + (i % 2) * 0.28;
      rMesh.position.set((i - 3.5) * 1.35, yLane, zLane);
      this.scene.add(rMesh);

      this.windRibbons.push({
        mesh: rMesh,
        baseGeoPos: rMesh.geometry.attributes.position.array.slice(),
        mat: rMat,
        phase: i * 1.3,
        rank: i
      });
    }

    const moteGeo = new THREE.SphereGeometry(0.048, 8, 8);
    for (let i = 0; i < 18; i++) {
      const mMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x567a99 : 0xfaf7f2,
        transparent: true,
        opacity: 0
      });
      const m = new THREE.Mesh(moteGeo, mMat);
      m.position.set(
        (Math.random() - 0.5) * 9,
        1.3 + Math.random() * 1.9,
        -1.2 + Math.random() * 4.4
      );
      this.scene.add(m);
      this.windParticles.push({ mesh: m, mat: mMat, rank: i, seed: Math.random() * 10 });
    }
  }

  _spawn3DRingRipple(pos, hexColor) {
    const mat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.66, 36), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(pos);
    this.scene.add(ring);
    this.ringRipples.push({ mesh: ring, mat, scale: 1.0, life: 0.65 });
  }

  _createParcelMesh() {
    const sideMat = new THREE.MeshStandardMaterial({ map: this.cartonTextures.sideTex, roughness: 0.74 });
    const topMat = new THREE.MeshStandardMaterial({ map: this.cartonTextures.topTex, roughness: 0.70 });
    const botMat = new THREE.MeshStandardMaterial({ color: 0xb6926c, roughness: 0.85 });
    const mats = [sideMat, sideMat, topMat, botMat, sideMat, sideMat];

    // Compact Deadstock Parcel sized nicely for the 3 cylindrical waste bins
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.58), mats);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  prepareTurn(chancesRemaining) {
    if (this.activeParcel) {
      this.scene.remove(this.activeParcel);
      this.activeParcel = null;
    }
    this.stackMeshes.forEach((m) => this.scene.remove(m));
    this.stackMeshes = [];

    if (chancesRemaining <= 0) {
      this.aimPivot.visible = false;
      return;
    }

    this.activeParcel = this._createParcelMesh();
    this.activeParcel.position.set(0, 1.69, 5.15);
    this.scene.add(this.activeParcel);

    const extra = Math.max(0, chancesRemaining - 1);
    for (let i = 0; i < extra; i++) {
      const col = Math.floor(i / 3);
      const row = i % 3;
      const sm = this._createParcelMesh();
      sm.scale.setScalar(0.86);
      sm.position.set(-1.72 - col * 0.65, 1.65 + row * 0.42, 5.15 + (row % 2) * 0.04);
      sm.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.09;
      this.scene.add(sm);
      this.stackMeshes.push(sm);
    }

    this.setAimAngle(0);
    this.aimPivot.visible = this.showAim;
  }

  resetRoundScene(chancesPerQuestion, difficulty = 'normal') {
    this.landedParcels.forEach((p) => {
      if (p.parent) p.parent.remove(p);
    });
    this.landedParcels = [];

    if (this.flyingParcel) {
      this.scene.remove(this.flyingParcel.mesh);
      this.flyingParcel = null;
    }

    this.rebuildBins(difficulty);
    this.prepareTurn(chancesPerQuestion);
  }

  setPower(pct, isLobby = false) {
    this.isLobbyPreview = Boolean(isLobby);
    const prev = this.targetPower;
    this.targetPower = Math.max(0, Math.min(100, pct));
    if (!isLobby && this.targetPower === 0) {
      this.power = 0;
      this.lampSurge = 0;
      this.lampSwing = 0;
    } else if (!isLobby && this.targetPower > prev) {
      this.lampSurge = 1.0;
      this.lampSwing = 1.0;
      this.lampShockLife = 0.85;
      this.lampShockRing.scale.setScalar(0.75);
    }
  }

  setWind(windSpeedSigned) {
    this.wind = windSpeedSigned;
  }

  setShowAim(visible) {
    this.showAim = visible;
    this.aimPivot.visible = visible && Boolean(this.activeParcel) && !this.flyingParcel;
  }

  setAimAngle(deg) {
    this.aimAngleDeg = THREE.MathUtils.clamp(deg, -48, 48);
    this.aimPivot.rotation.y = -THREE.MathUtils.degToRad(this.aimAngleDeg);
  }

  canThrow() {
    return Boolean(this.activeParcel) && !this.flyingParcel;
  }

  // Trigger visual & electric feedback when a parcel enters Bin A, B, or C!
  celebrateBinOutcome(binIdx, isCorrectAnswer) {
    const bin = this.bins[binIdx];
    if (!bin) return;

    bin.flashTimer = 0.75;
    if (isCorrectAnswer) {
      bin.bounce = 1.0;
      bin.rimMat.color.setHex(0xfbbf24);
      bin.rimMat.emissive.setHex(0xf59e0b);
      bin.rimMat.emissiveIntensity = 1.8;
      this._spawn3DRingRipple(new THREE.Vector3(bin.x, this.rimY + 0.06, this.binZ), 0xfbbf24);
      this._spawnEnergyFromBin(binIdx);
    } else {
      bin.shake = 1.0;
      bin.rimMat.color.setHex(0xef4444);
      bin.rimMat.emissive.setHex(0xdc2626);
      bin.rimMat.emissiveIntensity = 1.6;
      this._spawn3DRingRipple(new THREE.Vector3(bin.x, this.rimY + 0.06, this.binZ), 0xef4444);
    }
  }

  _spawnEnergyFromBin(binIdx) {
    const curve = this.binConduitCurves[binIdx];
    if (!curve) return;
    for (let i = 0; i < 5; i++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xfffbeb : 0xfbbf24 })
      );
      orb.position.copy(curve.getPoint(0));
      this.scene.add(orb);
      this.energyPulses.push({ mesh: orb, curve, t: -i * 0.08, speed: 2.35 });
    }
  }

  throwParcel(angleDeg, onResult) {
    if (!this.canThrow()) return false;

    this.setAimAngle(angleDeg);
    this.aimPivot.visible = false;

    const mesh = this.activeParcel;
    this.activeParcel = null;

    this.audio.playThrow();

    const flightT = 0.88;
    const dz = this.binZ - 5.15; // -7.50
    const vz = dz / flightT;     // -8.52
    const vy0 = 7.12;
    const rad = THREE.MathUtils.degToRad(this.aimAngleDeg);
    const vx0 = Math.tan(rad) * Math.abs(vz);

    this.flyingParcel = {
      mesh,
      pos: mesh.position.clone(),
      vel: new THREE.Vector3(vx0, vy0, vz),
      rotVel: new THREE.Vector3(-4.5, rad * 1.8, -rad * 2.6),
      phase: 'air',
      targetBin: null,
      rimChecked: false,
      rimHit: false,
      resolveTimer: 0,
      onResult
    };
    return true;
  }

  spawnVictoryConfetti() {
    const colors = [0xe5a93c, 0x567a99, 0x67a387, 0xc67b5c];
    const geo = new THREE.BoxGeometry(0.15, 0.04, 0.1);
    for (let i = 0; i < 52; i++) {
      const p = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
      p.position.set((Math.random() - 0.5) * 8, 5.8 + Math.random() * 2.5, -4 + Math.random() * 5);
      this.scene.add(p);
      this.confetti.push({
        mesh: p,
        vel: new THREE.Vector3((Math.random() - 0.5) * 2.0, -1.2 - Math.random() * 1.4, (Math.random() - 0.5) * 2.0),
        life: 3.2 + Math.random()
      });
    }
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.045);
    const elapsed = this.clock.elapsedTime;

    // 1. Hero Edison Lamp Ignition, Halo, Sunburst Rays & Gantry Bars
    const desiredPower = this.isLobbyPreview
      ? (Math.sin(elapsed * 1.4) * 0.5 + 0.5) * 100
      : this.targetPower;

    this.power = THREE.MathUtils.lerp(this.power, desiredPower, dt * 4.5);
    const pNorm = THREE.MathUtils.clamp(this.power / 100, 0, 1);

    if (this.lampSurge > 0) this.lampSurge = Math.max(0, this.lampSurge - dt * 2.2);
    if (this.lampSwing > 0) this.lampSwing = Math.max(0, this.lampSwing - dt * 1.1);
    const surgeBoost = Math.sin(this.lampSurge * Math.PI);
    this.lampPendant.scale.setScalar(1.0 + surgeBoost * 0.22);
    this.lampPendant.rotation.z = Math.sin(elapsed * 8.5) * 0.14 * this.lampSwing;

    const offGlass = new THREE.Color(0x282d36);
    const midGlass = new THREE.Color(0xfbbf24);
    const fullGlass = new THREE.Color(0xfffef0);
    if (pNorm < 0.5) {
      this.bulbGlassMat.color.lerpColors(offGlass, midGlass, pNorm * 2);
    } else {
      this.bulbGlassMat.color.lerpColors(midGlass, fullGlass, (pNorm - 0.5) * 2);
    }
    this.bulbGlassMat.opacity = 0.52 + pNorm * 0.46;
    this.bulbGlassMat.emissiveIntensity = Math.pow(pNorm, 1.1) * 2.8 + surgeBoost * 1.8;

    this.filamentMat.color.lerpColors(new THREE.Color(0x22262e), new THREE.Color(0xffffff), pNorm);
    this.filamentMat.emissiveIntensity = Math.pow(pNorm, 0.9) * 5.2 + surgeBoost * 2.5;

    this.coreGlowMat.opacity = Math.pow(pNorm, 1.2) * 0.92;
    this.coreGlow.scale.setScalar(0.5 + pNorm * 0.72 + surgeBoost * 0.25);

    this.haloMat.opacity = Math.pow(pNorm, 1.1) * 0.95 + surgeBoost * 0.3;
    this.haloMesh.scale.setScalar(0.85 + pNorm * 0.55 + Math.sin(elapsed * 4.0) * 0.04 * pNorm + surgeBoost * 0.35);

    this.sunburstMat.opacity = pNorm > 0.15 ? Math.pow((pNorm - 0.15) / 0.85, 1.2) * 0.90 : 0;
    this.sunburstMesh.rotation.z += dt * (0.35 + pNorm * 0.65);
    this.sunburstMesh.scale.setScalar(0.82 + pNorm * 0.48 + surgeBoost * 0.25);

    this.medallionRimMat.emissiveIntensity = pNorm >= 0.95 ? 1.4 : pNorm * 0.4;
    this.bulbLight.intensity = Math.pow(pNorm, 1.3) * 18.0 + surgeBoost * 8.0;

    if (this.lampShockLife > 0) {
      this.lampShockLife = Math.max(0, this.lampShockLife - dt * 1.3);
      const prog = 1.0 - this.lampShockLife / 0.85;
      this.lampShockRing.scale.setScalar(0.8 + prog * 2.4);
      this.lampShockMat.opacity = Math.max(0, (1.0 - prog) * 0.95);
    } else {
      this.lampShockMat.opacity = 0;
    }

    this.meterBars.forEach((colSegs) => {
      colSegs.forEach((smat, idx) => {
        const thresh = (idx + 0.35) / colSegs.length;
        const lit = pNorm >= thresh;
        smat.color.setHex(lit ? 0xfbbf24 : 0x3b424d);
        smat.emissiveIntensity = lit ? (1.4 + surgeBoost * 0.8) : 0;
      });
    });

    // 2. Expressive Wind System
    const absW = Math.abs(this.wind);
    const windSign = this.wind >= 0 ? 1 : -1;
    const wStrength = THREE.MathUtils.clamp((absW - 1.2) / 5.5, 0, 1);

    if (this.wind > 0.05) {
      this.fans.leftFan.rotor.rotation.z -= dt * (3.5 + absW * 3.4);
      this.fans.leftFan.rimMat.color.setHex(0xdca54c);
      this.fans.rightFan.rimMat.color.setHex(0x646d78);
    } else if (this.wind < -0.05) {
      this.fans.rightFan.rotor.rotation.z += dt * (3.5 + absW * 3.4);
      this.fans.rightFan.rimMat.color.setHex(0xdca54c);
      this.fans.leftFan.rimMat.color.setHex(0x646d78);
    }

    const targetLiftAngle = THREE.MathUtils.lerp(Math.PI * 0.84, Math.PI * 0.46, Math.pow(wStrength, 0.72));
    const flutter = Math.sin(elapsed * (4.5 + absW * 3.2)) * (0.04 + wStrength * 0.09);
    this.windsockPivot.rotation.z = THREE.MathUtils.lerp(
      this.windsockPivot.rotation.z,
      -windSign * (targetLiftAngle + flutter),
      dt * 6
    );

    const activeRibbonCount = absW < 0.2 ? 0 : Math.max(3, Math.round(3 + wStrength * 5));
    this.windRibbons.forEach((r) => {
      const isVisible = r.rank < activeRibbonCount;
      const targetOp = isVisible ? (0.42 + wStrength * 0.50) : 0;
      r.mat.opacity = THREE.MathUtils.lerp(r.mat.opacity, targetOp, dt * 5);
      r.mesh.scale.x = windSign * (0.82 + wStrength * 0.72);
      r.mesh.scale.y = 0.82 + wStrength * 0.45;
      r.mesh.position.x += this.wind * dt * 2.15;
      if (windSign > 0 && r.mesh.position.x > 5.2) r.mesh.position.x = -5.2;
      if (windSign < 0 && r.mesh.position.x < -5.2) r.mesh.position.x = 5.2;

      const posAttr = r.mesh.geometry.attributes.position;
      for (let vi = 0; vi < posAttr.count; vi++) {
        const bx = r.baseGeoPos[vi * 3];
        const by = r.baseGeoPos[vi * 3 + 1];
        const wave = Math.sin(bx * 2.4 - elapsed * (4.0 + absW * 2.0) + r.phase) * (0.05 + wStrength * 0.09);
        posAttr.setY(vi, by + wave);
      }
      posAttr.needsUpdate = true;
    });

    const activeMotes = absW < 0.2 ? 0 : Math.round(6 + wStrength * 12);
    this.windParticles.forEach((m) => {
      const targetOp = m.rank < activeMotes ? (0.42 + wStrength * 0.45) : 0;
      m.mat.opacity = THREE.MathUtils.lerp(m.mat.opacity, targetOp, dt * 4);
      m.mesh.position.x += this.wind * dt * 2.35;
      m.mesh.position.y += Math.sin(elapsed * 3.5 + m.seed) * dt * 0.3;
      if (windSign > 0 && m.mesh.position.x > 5.4) m.mesh.position.x = -5.4;
      if (windSign < 0 && m.mesh.position.x < -5.4) m.mesh.position.x = 5.4;
    });

    // 3. Animate Trash Bins (Bounce on correct hit, Shake on wrong answer, Rim flash decay)
    this.bins.forEach((bin) => {
      if (bin.flashTimer > 0) {
        bin.flashTimer = Math.max(0, bin.flashTimer - dt);
        if (bin.flashTimer === 0) {
          bin.rimMat.color.setHex(0xfaf7f2);
          bin.rimMat.emissive.setHex(bin.defaultHex);
          bin.rimMat.emissiveIntensity = 0.12;
        }
      }
      if (bin.bounce > 0) {
        bin.bounce = Math.max(0, bin.bounce - dt * 4.2);
        const s = 1.0 + Math.sin(bin.bounce * Math.PI) * 0.09;
        bin.bodyGroup.scale.set(s, 2.0 - s, s);
      } else {
        bin.bodyGroup.scale.set(1, 1, 1);
      }
      if (bin.shake > 0) {
        bin.shake = Math.max(0, bin.shake - dt * 3.5);
        bin.bodyGroup.position.x = Math.sin(elapsed * 38) * 0.12 * bin.shake;
      } else {
        bin.bodyGroup.position.x = 0;
      }
    });

    for (let i = this.ringRipples.length - 1; i >= 0; i--) {
      const rr = this.ringRipples[i];
      rr.life -= dt;
      if (rr.life <= 0) {
        this.scene.remove(rr.mesh);
        rr.mat.dispose();
        this.ringRipples.splice(i, 1);
        continue;
      }
      rr.scale += dt * 3.4;
      rr.mesh.scale.setScalar(rr.scale);
      rr.mat.opacity = Math.max(0, rr.life * 1.35);
    }

    // 4. Parcel Flight & 3-Bin Circular Rim-Bounce Physics
    if (this.flyingParcel) {
      const fp = this.flyingParcel;
      const g = -16.0;

      if (fp.phase === 'air') {
        fp.vel.x += this.wind * 1.35 * dt;
        fp.vel.y += g * dt;
        fp.pos.addScaledVector(fp.vel, dt);

        fp.mesh.position.copy(fp.pos);
        fp.mesh.rotation.x += fp.rotVel.x * dt;
        fp.mesh.rotation.y += fp.rotVel.y * dt;
        fp.mesh.rotation.z += fp.rotVel.z * dt;

        // Check crossing Trash Bin Rim Plane (y <= rimY + 0.15)
        if (!fp.rimChecked && fp.vel.y < 0 && fp.pos.y <= this.rimY + 0.15) {
          fp.rimChecked = true;

          // Find closest bin among A (0), B (1), C (2)
          let closestBin = null;
          let minDist = Infinity;
          this.bins.forEach((b) => {
            const d = Math.hypot(fp.pos.x - b.x, fp.pos.z - this.binZ);
            if (d < minDist) {
              minDist = d;
              closestBin = b;
            }
          });

          const boxR = 0.26;
          const cleanInside = minDist <= this.binRadius - boxR * 0.62;
          const nearRim = minDist <= this.binRadius + boxR * 0.85;

          if (cleanInside && closestBin) {
            fp.targetBin = closestBin;
            fp.phase = 'settling_in_bin';
          } else if (nearRim && closestBin) {
            fp.rimHit = true;
            this.audio.playRimHit();
            const rx = fp.pos.x - closestBin.x;
            const rz = fp.pos.z - this.binZ;
            const normLen = Math.max(0.001, Math.hypot(rx, rz));
            const nx = rx / normLen;
            const nz = rz / normLen;

            if (minDist < this.binRadius - 0.02) {
              // Inner bevel bank shot -> rattles into this bin!
              fp.targetBin = closestBin;
              fp.vel.set(-nx * 1.5, 1.75, -nz * 1.5);
              fp.rotVel.set(6, 3, -5);
              fp.phase = 'settling_in_bin';
            } else {
              // Outer/top rim lip -> bounces UP and radially OUT!
              fp.vel.set(nx * 3.4, 3.5, nz * 2.8 + 0.8);
              fp.rotVel.set(7, 5, -6);
              fp.phase = 'bouncing_out';
            }
          } else {
            fp.phase = 'bouncing_out';
          }
        }
      } else if (fp.phase === 'settling_in_bin') {
        const bin = fp.targetBin;
        fp.vel.y += g * dt;
        fp.pos.addScaledVector(fp.vel, dt);

        // Constrain inside tapered cylinder walls
        const dx = fp.pos.x - bin.x;
        const dz = fp.pos.z - this.binZ;
        const radial = Math.hypot(dx, dz);
        const maxR = Math.max(0.12, this.binRadius * 0.72 - 0.22);
        if (radial > maxR) {
          fp.pos.x = bin.x + (dx / radial) * maxR;
          fp.pos.z = this.binZ + (dz / radial) * maxR;
        }

        const settleY = 0.52;
        if (fp.pos.y <= settleY) {
          fp.pos.y = settleY;
          fp.mesh.position.copy(fp.pos);
          this.landedParcels.push(fp.mesh);

          const cb = fp.onResult;
          const enteredIdx = bin.idx;
          const bank = fp.rimHit;
          this.flyingParcel = null;
          if (cb) cb({ enteredBin: enteredIdx, rimBankShot: bank });
        } else {
          fp.mesh.position.copy(fp.pos);
          fp.mesh.rotation.x += fp.rotVel.x * dt * 0.5;
        }
      } else if (fp.phase === 'bouncing_out') {
        fp.vel.y += g * dt;
        fp.pos.addScaledVector(fp.vel, dt);

        if (fp.pos.y <= 0.25) {
          fp.pos.y = 0.25;
          if (Math.abs(fp.vel.y) > 1.8) {
            this.audio.playFloorBounce();
            this._spawn3DRingRipple(new THREE.Vector3(fp.pos.x, 0.03, fp.pos.z), 0xc87355);
            fp.vel.y = -fp.vel.y * 0.36;
            fp.vel.x *= 0.55;
            fp.vel.z *= 0.55;
            fp.rotVel.multiplyScalar(0.4);
          } else {
            fp.vel.set(0, 0, 0);
            fp.resolveTimer += dt;
          }
        }

        fp.mesh.position.copy(fp.pos);
        fp.mesh.rotation.x += fp.rotVel.x * dt;
        fp.mesh.rotation.z += fp.rotVel.z * dt;

        if (fp.resolveTimer >= 0.22 || fp.pos.z < -12 || Math.abs(fp.pos.x) > 11) {
          this.landedParcels.push(fp.mesh);
          const cb = fp.onResult;
          const wasRim = fp.rimHit;
          this.flyingParcel = null;
          if (cb) cb({ enteredBin: -1, rimOut: wasRim });
        }
      }
    }

    // 5. Energy Pulses & Confetti
    for (let i = this.energyPulses.length - 1; i >= 0; i--) {
      const ep = this.energyPulses[i];
      ep.t += dt * ep.speed;
      if (ep.t < 0) continue;
      if (ep.t >= 1) {
        this.scene.remove(ep.mesh);
        this.energyPulses.splice(i, 1);
        continue;
      }
      ep.mesh.position.copy(ep.curve.getPoint(ep.t));
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.scene.remove(c.mesh);
        c.mesh.material.dispose();
        this.confetti.splice(i, 1);
        continue;
      }
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += dt * 3;
      c.mesh.rotation.y += dt * 2.2;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _bindResize() {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }
}
