"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * FrontierExperience — the second cinematic scroll journey.
 *
 * Five industries, five particle formations, ONE particle system that
 * morphs between them as you scroll. The morph itself is the message:
 * one studio, many frontiers.
 *
 *   01  AI & Business OS       → neural network, data flowing through edges
 *   02  Defense & Nat-Sec      → radar dome, rotating sweep, contact blips
 *   03  Infrastructure         → city grid from above, traffic flow
 *   04  Financial Intelligence → living market terrain + price line
 *   05  Founder Infrastructure → ascending launch helix
 *
 * Same architecture as SignalExperience: tall spacer container + fixed
 * full-viewport layer, scroll progress drives everything, exponential
 * smoothing for inertia. The layer hides itself entirely when outside
 * its scroll range so it never fights the intro canvas for the GPU.
 */

type FrontierCaption = {
  eyebrow: string;
  title: string;
  sub: string;
};

const CAPTIONS: FrontierCaption[] = [
  {
    eyebrow: "Frontier 01 · The Foundation",
    title: "Artificial Intelligence & Business Operating Systems",
    sub: "Systems that think, decide, and execute — the substrate for everything we build.",
  },
  {
    eyebrow: "Frontier 02",
    title: "Defense & National Security",
    sub: "Software for the missions that cannot fail.",
  },
  {
    eyebrow: "Frontier 03",
    title: "Infrastructure Intelligence",
    sub: "Making the systems that run the world visible — and optimizable.",
  },
  {
    eyebrow: "Frontier 04",
    title: "Financial Intelligence",
    sub: "Finding signal in the fastest, noisiest market on earth.",
  },
  {
    eyebrow: "Frontier 05",
    title: "Founder & Startup Infrastructure",
    sub: "The operating layer that turns founders into companies.",
  },
];

// Per-act camera: orbit azimuth, height, radius, look-at height
const CAMS = [
  { az: 0.0, y: 2, r: 27, lookY: 0 },
  { az: 0.6, y: 8, r: 29, lookY: -1 },
  { az: -0.5, y: 12, r: 30, lookY: -2 },
  { az: 0.2, y: 5, r: 27, lookY: 0 },
  { az: 0.0, y: 1, r: 27, lookY: 2 },
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number, a: number, b: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const fract = (x: number) => x - Math.floor(x);

/** Deterministic PRNG so formations are stable across renders. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSprite(): THREE.CanvasTexture {
  const size = 64;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}

type Formation = {
  pos: Float32Array; // N*3 baked positions
  m0: Float32Array; // N   semantic channel 1 (type / azimuth / flow speed)
  m1: Float32Array; // N   semantic channel 2 (speed / flags)
  aux?: Float32Array; // N*6 edge endpoints (neural net only)
};

/* ────────────────────────── formation generators ── */

function genNeural(N: number): Formation {
  const rnd = mulberry32(101);
  const pos = new Float32Array(N * 3);
  const m0 = new Float32Array(N);
  const m1 = new Float32Array(N);
  const aux = new Float32Array(N * 6);

  const layersX = [-13, -4.5, 4.5, 13];
  const counts = [7, 11, 11, 5];
  const nodes: number[][][] = layersX.map((x, L) => {
    const arr: number[][] = [];
    for (let k = 0; k < counts[L]; k++) {
      const ang = (k / counts[L]) * Math.PI * 2 + rnd() * 0.4;
      const r = 5 + rnd() * 2.4;
      arr.push([x, Math.cos(ang) * r, Math.sin(ang) * r * 0.75]);
    }
    return arr;
  });

  const edges: Array<[number[], number[]]> = [];
  for (let L = 0; L < 3; L++) {
    for (const a of nodes[L]) {
      const conns = 2 + Math.floor(rnd() * 2);
      for (let c = 0; c < conns; c++) {
        const b = nodes[L + 1][Math.floor(rnd() * nodes[L + 1].length)];
        edges.push([a, b]);
      }
    }
  }

  const flat = nodes.flat();
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.75;
  const nNode = Math.floor(N * 0.4);

  for (let i = 0; i < N; i++) {
    if (i < nNode) {
      const nd = flat[i % flat.length];
      const x = nd[0] + gauss() * 0.55;
      const y = nd[1] + gauss() * 0.55;
      const z = nd[2] + gauss() * 0.55;
      pos.set([x, y, z], i * 3);
      aux.set([x, y, z, x, y, z], i * 6); // a === b → no flow
      m0[i] = 0;
      m1[i] = 0;
    } else {
      const [a, b] = edges[Math.floor(rnd() * edges.length)];
      const jx = gauss() * 0.22;
      const jy = gauss() * 0.22;
      const jz = gauss() * 0.22;
      const ax = a[0] + jx, ay = a[1] + jy, az = a[2] + jz;
      const bx = b[0] + jx, by = b[1] + jy, bz = b[2] + jz;
      const t = rnd();
      pos.set([ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t], i * 3);
      aux.set([ax, ay, az, bx, by, bz], i * 6);
      m0[i] = 0.5 + rnd(); // flow speed
      m1[i] = t; // start offset
    }
  }
  return { pos, m0, m1, aux };
}

function genDome(N: number): Formation {
  const rnd = mulberry32(202);
  const pos = new Float32Array(N * 3);
  const m0 = new Float32Array(N);
  const m1 = new Float32Array(N);
  const R = 13;
  const CY = -4;
  let i = 0;

  const put = (x: number, y: number, z: number, ground: number) => {
    if (i >= N) return;
    pos.set([x, y, z], i * 3);
    m0[i] = Math.atan2(z, x); // azimuth for the radar sweep
    m1[i] = ground;
    i++;
  };

  // latitude rings
  for (let e = 5; i < N * 0.45 && e <= 80; e += 7.5) {
    const el = (e * Math.PI) / 180;
    const count = Math.floor(Math.cos(el) * 110 + 24);
    for (let k = 0; k < count; k++) {
      const az = (k / count) * Math.PI * 2 + rnd() * 0.03;
      put(
        R * Math.cos(el) * Math.cos(az),
        CY + R * Math.sin(el),
        R * Math.cos(el) * Math.sin(az),
        0,
      );
    }
  }
  // meridian arcs
  const target2 = Math.floor(N * 0.7);
  for (let m = 0; m < 16 && i < target2; m++) {
    const az = (m / 16) * Math.PI * 2;
    for (let e = 2; e <= 80 && i < target2; e += 2.4) {
      const el = (e * Math.PI) / 180;
      put(
        R * Math.cos(el) * Math.cos(az),
        CY + R * Math.sin(el),
        R * Math.cos(el) * Math.sin(az),
        0,
      );
    }
  }
  // ground scatter — radar contacts
  const target3 = Math.floor(N * 0.88);
  while (i < target3) {
    const r = Math.sqrt(rnd()) * 12.5;
    const az = rnd() * Math.PI * 2;
    put(Math.cos(az) * r, CY, Math.sin(az) * r, 1);
  }
  // ambient stars
  while (i < N) {
    const r = 26 + rnd() * 18;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    put(
      r * Math.sin(ph) * Math.cos(th),
      r * Math.cos(ph) * 0.5 + 2,
      r * Math.sin(ph) * Math.sin(th),
      0,
    );
  }
  return { pos, m0, m1 };
}

function genCity(N: number): Formation {
  const rnd = mulberry32(303);
  const pos = new Float32Array(N * 3);
  const m0 = new Float32Array(N);
  const m1 = new Float32Array(N);
  const GY = -6;
  const lines: number[] = [];
  for (let c = -13; c <= 13; c += 3.25) lines.push(c);
  let i = 0;

  const put = (x: number, y: number, z: number, t0: number, t1: number) => {
    if (i >= N) return;
    pos.set([x, y, z], i * 3);
    m0[i] = t0;
    m1[i] = t1;
    i++;
  };

  // static street points
  const nStreet = Math.floor(N * 0.42);
  while (i < nStreet) {
    const line = lines[Math.floor(rnd() * lines.length)];
    const c = -13 + rnd() * 26;
    if (rnd() < 0.5) put(c, GY, line, 0, 0);
    else put(line, GY, c, 0, 0);
  }
  // traffic flow
  const nFlow = Math.floor(N * 0.54);
  while (i < nFlow) {
    const line = lines[Math.floor(rnd() * lines.length)];
    const speed = 0.6 + rnd();
    if (rnd() < 0.5) put(0, GY, line, 1, speed);
    else put(line, GY, 0, 2, speed);
  }
  // buildings at selected intersections
  const towers: Array<[number, number, number]> = [];
  for (let k = 0; k < 16; k++) {
    towers.push([
      lines[Math.floor(rnd() * lines.length)],
      lines[Math.floor(rnd() * lines.length)],
      5 + rnd() * 9,
    ]);
  }
  const nBuild = Math.floor(N * 0.86);
  while (i < nBuild) {
    const [tx, tz, h] = towers[Math.floor(rnd() * towers.length)];
    put(
      tx + (rnd() - 0.5) * 1.1,
      GY + Math.pow(rnd(), 1.3) * h,
      tz + (rnd() - 0.5) * 1.1,
      3,
      0,
    );
  }
  while (i < N) {
    const r = 28 + rnd() * 16;
    const th = rnd() * Math.PI * 2;
    put(Math.cos(th) * r, rnd() * 16 - 2, Math.sin(th) * r, 4, 0);
  }
  return { pos, m0, m1 };
}

function genMarket(N: number): Formation {
  const rnd = mulberry32(404);
  const pos = new Float32Array(N * 3);
  const m0 = new Float32Array(N);
  const m1 = new Float32Array(N);
  let i = 0;

  // random-walk price line, baked
  const walk: number[] = [];
  let y = 0;
  for (let k = 0; k <= 60; k++) {
    y += (rnd() - 0.46) * 1.4;
    y = Math.max(-3, Math.min(6, y));
    walk.push(y);
  }
  const lineY = (x: number) => {
    const u = ((x + 14) / 28) * 60;
    const k = Math.max(0, Math.min(59, Math.floor(u)));
    return walk[k] + (walk[k + 1] - walk[k]) * (u - k);
  };

  const nSurface = Math.floor(N * 0.62);
  while (i < nSurface) {
    const x = -14 + rnd() * 28;
    const z = -9 + rnd() * 18;
    pos.set([x, -4, z], i * 3);
    m0[i] = 0;
    m1[i] = 0;
    i++;
  }
  const nLine = Math.floor(N * 0.78);
  while (i < nLine) {
    const x = -14 + rnd() * 28;
    pos.set([x, 1 + lineY(x) + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.6], i * 3);
    m0[i] = 1;
    m1[i] = 0;
    i++;
  }
  while (i < N) {
    const r = 26 + rnd() * 18;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    pos.set(
      [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6 + 3, r * Math.sin(ph) * Math.sin(th)],
      i * 3,
    );
    m0[i] = 2;
    m1[i] = 0;
    i++;
  }
  return { pos, m0, m1 };
}

function genAscent(N: number): Formation {
  const rnd = mulberry32(505);
  const pos = new Float32Array(N * 3);
  const m0 = new Float32Array(N);
  const m1 = new Float32Array(N);
  let i = 0;

  const nHelix = Math.floor(N * 0.45);
  while (i < nHelix) {
    const y = -12 + rnd() * 26;
    const taper = 1 - ((y + 12) / 26) * 0.35;
    const r = (3.8 + rnd() * 3) * taper;
    const az = rnd() * Math.PI * 2;
    pos.set([Math.cos(az) * r, y, Math.sin(az) * r], i * 3);
    m0[i] = 0;
    m1[i] = 0.25 + rnd() * 0.9; // rotation speed
    i++;
  }
  const nStream = Math.floor(N * 0.65);
  while (i < nStream) {
    const r = 0.5 + rnd() * 1.8;
    const az = rnd() * Math.PI * 2;
    pos.set([Math.cos(az) * r, 0, Math.sin(az) * r], i * 3);
    m0[i] = 1;
    m1[i] = 0.7 + rnd() * 0.8; // ascent speed
    i++;
  }
  while (i < N) {
    const r = 18 + rnd() * 24;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    pos.set(
      [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)],
      i * 3,
    );
    m0[i] = 2;
    m1[i] = 0;
    i++;
  }
  return { pos, m0, m1 };
}

/* ────────────────────────── component ── */

export function FrontierExperience() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tickRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    if (!container || !layer || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.014);
    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      300,
    );

    const N = isMobile ? 2600 : 5200;
    const formations: Formation[] = [
      genNeural(N),
      genDome(N),
      genCity(N),
      genMarket(N),
      genAscent(N),
    ];

    // per-particle hash phase + base brightness
    const phase = new Float32Array(N);
    const baseB = new Float32Array(N);
    const rnd = mulberry32(777);
    for (let i = 0; i < N; i++) {
      phase[i] = rnd();
      baseB[i] = 0.7 + rnd() * 0.3;
    }

    const positions = new Float32Array(N * 3);
    positions.set(formations[0].pos);
    const colors = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const sprite = makeSprite();
    const mat = new THREE.PointsMaterial({
      size: 0.15,
      map: sprite,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
      opacity: 0.95,
    });
    scene.add(new THREE.Points(geo, mat));

    /* pos+brightness of particle i in act a at time t → writes tmp[0..2], returns brightness */
    const tmp = [0, 0, 0];
    function actPB(a: number, i: number, t: number): number {
      const F = formations[a];
      const bx = F.pos[i * 3];
      const by = F.pos[i * 3 + 1];
      const bz = F.pos[i * 3 + 2];
      const ph = phase[i];

      switch (a) {
        case 0: {
          // neural: flow along edges
          const aux = F.aux!;
          const tt = fract(F.m1[i] + t * 0.05 * F.m0[i]);
          const ax = aux[i * 6], ay = aux[i * 6 + 1], az = aux[i * 6 + 2];
          const ex = aux[i * 6 + 3], ey = aux[i * 6 + 4], ez = aux[i * 6 + 5];
          const sh = Math.sin(t * 1.6 + ph * 6.283) * 0.06;
          tmp[0] = ax + (ex - ax) * tt + sh;
          tmp[1] = ay + (ey - ay) * tt + sh * 0.7;
          tmp[2] = az + (ez - az) * tt;
          if (F.m0[i] > 0) {
            return tt < 0.06 ? 1.7 : 0.5 + 0.2 * Math.sin(t + ph * 6.28);
          }
          return 0.85 + 0.25 * Math.sin(t * 2 + ph * 6.28);
        }
        case 1: {
          // dome: radar sweep brightness
          tmp[0] = bx; tmp[1] = by; tmp[2] = bz;
          const az = F.m0[i];
          const d =
            ((az - t * 0.85) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const hl = d < 0.7 ? 1 - d / 0.7 : 0;
          let b = 0.3 + 1.1 * hl;
          if (F.m1[i] > 0.5) {
            const blip = Math.sin(t * 3 + ph * 40);
            if (blip > 0.93) b += (blip - 0.93) * 12;
          }
          return b;
        }
        case 2: {
          // city: traffic flow
          const type = F.m0[i];
          if (type === 1) {
            tmp[0] = -13 + fract(ph + t * 0.05 * F.m1[i]) * 26;
            tmp[1] = by; tmp[2] = bz;
            return 1.25;
          }
          if (type === 2) {
            tmp[0] = bx; tmp[1] = by;
            tmp[2] = -13 + fract(ph + t * 0.05 * F.m1[i]) * 26;
            return 1.25;
          }
          tmp[0] = bx; tmp[1] = by; tmp[2] = bz;
          if (type === 3) {
            const w = Math.sin(t * 0.8 + ph * 50);
            return 0.55 + (w > 0.92 ? 0.6 : 0);
          }
          return type === 0 ? 0.42 : 0.5;
        }
        case 3: {
          // market: living terrain + price line
          const type = F.m0[i];
          if (type === 0) {
            const dy =
              Math.sin(bx * 0.42 + t * 1.1) * Math.cos(bz * 0.36 - t * 0.8) * 1.1 +
              Math.sin(bx * 0.13 + t * 0.35) * 0.8;
            tmp[0] = bx; tmp[1] = -4 + dy; tmp[2] = bz;
            return 0.38 + clamp01((dy + 1.9) / 3.8) * 0.5;
          }
          tmp[0] = bx;
          tmp[1] = by + Math.sin(t * 2 + bx * 0.6) * 0.15;
          tmp[2] = bz;
          if (type === 1) {
            const head = fract(t * 0.22);
            const u = fract((bx + 14) / 28);
            return Math.abs(u - head) < 0.025 ? 2.2 : 1.15;
          }
          return 0.45 + 0.2 * Math.sin(t + ph * 9);
        }
        default: {
          // ascent: helix rotation + streamers
          const type = F.m0[i];
          if (type === 0) {
            const th = t * 0.5 * F.m1[i];
            const c = Math.cos(th), s = Math.sin(th);
            tmp[0] = bx * c - bz * s;
            tmp[1] = by + Math.sin(t + ph * 6.28) * 0.2;
            tmp[2] = bx * s + bz * c;
            return 0.7;
          }
          if (type === 1) {
            tmp[0] = bx; tmp[2] = bz;
            tmp[1] = -13 + fract(ph + t * 0.09 * F.m1[i]) * 28;
            return 1.15;
          }
          tmp[0] = bx; tmp[1] = by; tmp[2] = bz;
          return 0.4 + 0.25 * (Math.sin(t * 1.4 + ph * 20) > 0.8 ? 1 : 0);
        }
      }
    }

    // layout
    let vh = window.innerHeight;
    let top = 0;
    let trackLen = 1;
    const measure = () => {
      vh = window.innerHeight;
      const rect = container.getBoundingClientRect();
      top = rect.top + window.scrollY;
      trackLen = Math.max(1, container.offsetHeight - vh);
      camera.aspect = window.innerWidth / vh;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, vh);
    };
    measure();

    let mx = 0, my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reducedMotion) window.addEventListener("mousemove", onMouse);
    window.addEventListener("resize", measure);

    const clock = new THREE.Clock();
    let smoothed = -1;
    let rafId = 0;
    const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
    const colAttr = geo.getAttribute("color") as THREE.BufferAttribute;
    const pArr = posAttr.array as Float32Array;
    const cArr = colAttr.array as Float32Array;
    const tmp2 = [0, 0, 0];

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const raw = (window.scrollY - top) / trackLen;
      // hide + skip entirely outside our range (lets the intro own the GPU)
      if (raw <= -0.02 || raw >= 1.02) {
        layer.style.visibility = "hidden";
        smoothed = clamp01(raw);
        return;
      }
      layer.style.visibility = "visible";

      const rawC = clamp01(raw);
      if (smoothed < 0) smoothed = rawC;
      smoothed += (rawC - smoothed) * 0.085;
      const p = smoothed;

      layer.style.opacity = String(
        smoothstep(p, 0, 0.02) * (1 - smoothstep(p, 0.985, 1)),
      );

      const t = reducedMotion ? 0 : clock.getElapsedTime();

      // act + morph
      const a = Math.min(4, Math.floor(p * 5));
      const local = p * 5 - a;
      let a2 = a;
      let mt = 0;
      if (local > 0.68 && a < 4) {
        a2 = a + 1;
        mt = smoothstep(local, 0.68, 1);
      }

      for (let i = 0; i < N; i++) {
        let bA = actPB(a, i, t);
        let x = tmp[0], y = tmp[1], z = tmp[2];
        if (mt > 0) {
          tmp2[0] = tmp[0]; tmp2[1] = tmp[1]; tmp2[2] = tmp[2];
          const bB = actPB(a2, i, t);
          x = tmp2[0] + (tmp[0] - tmp2[0]) * mt;
          y = tmp2[1] + (tmp[1] - tmp2[1]) * mt;
          z = tmp2[2] + (tmp[2] - tmp2[2]) * mt;
          bA = bA * (1 - mt) + bB * mt;
        }
        pArr[i * 3] = x;
        pArr[i * 3 + 1] = y;
        pArr[i * 3 + 2] = z;
        const b = baseB[i] * bA;
        const cool = i % 6 === 0;
        cArr[i * 3] = cool ? b * 0.8 : b;
        cArr[i * 3 + 1] = cool ? b * 0.9 : b;
        cArr[i * 3 + 2] = b;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // camera: blend per-act orbits
      const cA = CAMS[a];
      const cB = CAMS[a2];
      const az =
        cA.az + (cB.az - cA.az) * mt + (local - 0.5) * 0.45 + t * 0.015 + mx * 0.08;
      const cy = cA.y + (cB.y - cA.y) * mt - my * 1.2;
      const cr = cA.r + (cB.r - cA.r) * mt;
      const ly = cA.lookY + (cB.lookY - cA.lookY) * mt;
      camera.position.set(Math.sin(az) * cr, cy, Math.cos(az) * cr);
      camera.lookAt(0, ly, 0);

      // captions
      for (let c = 0; c < CAPTIONS.length; c++) {
        const el = captionRefs.current[c];
        if (!el) continue;
        const from = c * 0.2 + 0.015;
        const to = c * 0.2 + 0.145;
        const o =
          smoothstep(p, from, from + 0.03) * (1 - smoothstep(p, to - 0.03, to));
        const w = clamp01((p - from) / (to - from));
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((0.5 - w) * 20).toFixed(1)}px)`;
        el.style.visibility = o > 0.005 ? "visible" : "hidden";
      }

      // progress ticks
      for (let k = 0; k < 5; k++) {
        const el = tickRefs.current[k];
        if (!el) continue;
        const active = k === a ? 1 - mt : k === a2 ? mt : 0;
        el.style.opacity = (0.25 + active * 0.75).toFixed(2);
        el.style.transform = `scaleX(${(1 + active * 0.6).toFixed(2)})`;
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measure);
      window.removeEventListener("mousemove", onMouse);
      geo.dispose();
      mat.dispose();
      sprite.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative" style={{ height: "600vh" }}>
      <div
        ref={layerRef}
        className="fixed inset-0 pointer-events-none"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="vignette absolute inset-0" />
        <div className="grain absolute inset-0 opacity-[0.05]" />

        {/* captions — bottom-left, editorial */}
        {CAPTIONS.map((c, i) => (
          <div
            key={i}
            ref={(el) => {
              captionRefs.current[i] = el;
            }}
            className="absolute left-6 sm:left-14 bottom-[16vh] max-w-xl text-left"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <div className="h-px w-12 bg-white/40 mb-6" />
            <div className="font-mono text-[10px] uppercase tracking-[0.42em] text-white/45 mb-4">
              {c.eyebrow}
            </div>
            <div className="display-xl text-white text-[clamp(1.7rem,3.6vw,3.1rem)]">
              {c.title}
            </div>
            <div className="mt-4 text-white/50 text-sm sm:text-base font-light leading-relaxed">
              {c.sub}
            </div>
          </div>
        ))}

        {/* frontier progress ticks */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {CAPTIONS.map((_, k) => (
            <span
              key={k}
              ref={(el) => {
                tickRefs.current[k] = el;
              }}
              className="block h-px w-6 bg-white origin-center transition-none"
              style={{ opacity: 0.25 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
