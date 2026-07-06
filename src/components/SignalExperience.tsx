"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Logo } from "./Logo";

/**
 * SignalExperience — the cinematic scroll-driven 3D intro.
 *
 * Concept: "Signal from Noise."
 *   Act 1 — a void of drifting particles (market noise)
 *   Act 2 — particles converge into the Innovator Projects mark (signal)
 *   Act 3 — the camera flies THROUGH the mark down a tunnel of four
 *           rings: Idea Lab → Build Lab → Growth Lab → Capital Lab
 *   Act 4 — arrival: the content sections take over
 *
 * Implementation notes:
 * - Scroll progress is measured against a tall spacer (the component's own
 *   height). Everything visual lives in a fixed, full-viewport layer.
 * - Rendering is real-time Three.js points (no pre-rendered frames), so the
 *   payload stays tiny and the visuals stay crisp at any resolution.
 * - Progress is smoothed with an exponential lerp for that premium inertia.
 * - Respects prefers-reduced-motion: mark renders pre-formed, no fly-through
 *   motion blur of particles, gentler captions.
 */

type Caption = {
  from: number;
  to: number;
  pos: "center" | "low";
  eyebrow?: string;
  title: string;
  sub?: string;
  big?: boolean;
};

const CAPTIONS: Caption[] = [
  {
    from: 0.06,
    to: 0.155,
    pos: "center",
    eyebrow: "The Innovator Projects",
    title: "Every market is noise.",
  },
  {
    from: 0.185,
    to: 0.33,
    pos: "center",
    title: "We build the systems that find the signal.",
  },
  {
    from: 0.36,
    to: 0.55,
    pos: "center",
    eyebrow: "An AI-native venture studio",
    title: "Innovating the Future.",
    sub: "We don't invest in founders. We become them.",
    big: true,
  },
  {
    from: 0.6,
    to: 0.695,
    pos: "low",
    eyebrow: "Phase 01",
    title: "Idea Lab",
    sub: "Signals become theses.",
  },
  {
    from: 0.7,
    to: 0.795,
    pos: "low",
    eyebrow: "Phase 02",
    title: "Build Lab",
    sub: "Theses become products.",
  },
  {
    from: 0.8,
    to: 0.885,
    pos: "low",
    eyebrow: "Phase 03",
    title: "Growth Lab",
    sub: "Products become traction.",
  },
  {
    from: 0.89,
    to: 0.975,
    pos: "low",
    eyebrow: "Phase 04",
    title: "Capital Lab",
    sub: "Traction becomes companies.",
  },
];

// Centerline segments of the mark (normalized coords, y-up):
// nested chevrons with the signature center split.
const SEGS: ReadonlyArray<readonly [number, number, number, number]> = [
  [-1.05, -0.85, -0.075, 0.95], // outer left beam
  [1.05, -0.85, 0.075, 0.95], // outer right beam
  [-0.55, -0.85, -0.06, 0.1], // inner left beam
  [0.55, -0.85, 0.06, 0.1], // inner right beam
];
const MARK_SCALE = 13;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number, a: number, b: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

// Camera starts at z=95 (inside visible range of the particle shell) so the
// opening frame is alive, not a black void. Was 150 — too deep in the fog.
function cameraZ(p: number): number {
  if (p < 0.5) return 95 + (34 - 95) * easeOutCubic(p / 0.5);
  if (p < 0.58) return 34 + (30 - 34) * ((p - 0.5) / 0.08);
  return 30 + (-200 - 30) * ((p - 0.58) / 0.42);
}

/** Soft round particle sprite (radial gradient) — beats square GL points. */
function makeSprite(): THREE.CanvasTexture {
  const size = 64;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}

export function SignalExperience() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fixedLayerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const skipRef = useRef<HTMLButtonElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const fixedLayer = fixedLayerRef.current;
    const canvas = canvasRef.current;
    if (!container || !fixedLayer || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isMobile = window.innerWidth < 768;

    // ─── renderer / scene / camera ───
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.009);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      500,
    );

    const sprite = makeSprite();

    // ─── particle system 1: noise → logo mark ───
    const N = isMobile ? 2200 : 4200;
    const noisePos = new Float32Array(N * 3);
    const logoPos = new Float32Array(N * 3);
    const dirXY = new Float32Array(N * 2); // radial dir for the "part" push
    const positions = new Float32Array(N * 3);
    const colors = new Float32Array(N * 3);

    // noise cloud: shell the camera flies toward
    for (let i = 0; i < N; i++) {
      const r = 18 + Math.random() * 52;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      noisePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      noisePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      noisePos[i * 3 + 2] = r * Math.cos(phi) * 0.9;
    }

    // logo positions: sample along the mark's beams
    const segLens = SEGS.map(([x1, y1, x2, y2]) =>
      Math.hypot(x2 - x1, y2 - y1),
    );
    const totalLen = segLens.reduce((a, b) => a + b, 0);
    let cursor = 0;
    SEGS.forEach(([x1, y1, x2, y2], s) => {
      const count =
        s === SEGS.length - 1
          ? N - cursor
          : Math.round((segLens[s] / totalLen) * N);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const px = -dy / len; // perpendicular for beam width
      const py = dx / len;
      for (let k = 0; k < count && cursor < N; k++, cursor++) {
        const t = Math.random();
        const w = (Math.random() - 0.5) * 0.085; // beam width jitter
        const x = (x1 + dx * t + px * w) * MARK_SCALE;
        const y = (y1 + dy * t + py * w) * MARK_SCALE;
        const z = (Math.random() - 0.5) * 1.4;
        logoPos[cursor * 3] = x;
        logoPos[cursor * 3 + 1] = y;
        logoPos[cursor * 3 + 2] = z;
        const d = Math.hypot(x, y) || 1;
        dirXY[cursor * 2] = x / d;
        dirXY[cursor * 2 + 1] = y / d;
      }
    });

    for (let i = 0; i < N; i++) {
      const cool = i % 6 === 0;
      const b = 0.7 + Math.random() * 0.3;
      colors[i * 3] = cool ? b * 0.8 : b;
      colors[i * 3 + 1] = cool ? b * 0.9 : b;
      colors[i * 3 + 2] = b;
      positions[i * 3] = noisePos[i * 3];
      positions[i * 3 + 1] = noisePos[i * 3 + 1];
      positions[i * 3 + 2] = noisePos[i * 3 + 2];
    }

    const markGeo = new THREE.BufferGeometry();
    markGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    markGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const markMat = new THREE.PointsMaterial({
      size: 0.16,
      map: sprite,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
      opacity: 0.95,
    });
    const markPoints = new THREE.Points(markGeo, markMat);
    scene.add(markPoints);

    // ─── particle system 2: tunnel dust (depth + speed sensation) ───
    const D = isMobile ? 900 : 1600;
    const dustArr = new Float32Array(D * 3);
    for (let i = 0; i < D; i++) {
      const r = 5 + Math.random() * 23;
      const th = Math.random() * Math.PI * 2;
      dustArr[i * 3] = Math.cos(th) * r;
      dustArr[i * 3 + 1] = Math.sin(th) * r * 0.8;
      dustArr[i * 3 + 2] = 40 - Math.random() * 240;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustArr, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.1,
      map: sprite,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xaab4c4,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // ─── particle system 3: the four pipeline rings ───
    const RING_Z = [-20, -70, -120, -170];
    const perRing = 260;
    const ringArr = new Float32Array(RING_Z.length * perRing * 3);
    let ri = 0;
    for (const rz of RING_Z) {
      for (let k = 0; k < perRing; k++, ri++) {
        const th = (k / perRing) * Math.PI * 2 + Math.random() * 0.02;
        const rad = 11 + (Math.random() - 0.5) * 0.7;
        ringArr[ri * 3] = Math.cos(th) * rad;
        ringArr[ri * 3 + 1] = Math.sin(th) * rad;
        ringArr[ri * 3 + 2] = rz + (Math.random() - 0.5) * 0.8;
      }
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute("position", new THREE.BufferAttribute(ringArr, 3));
    const ringMat = new THREE.PointsMaterial({
      size: 0.13,
      map: sprite,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffffff,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(ringGeo, ringMat));

    // ─── layout / scroll bookkeeping ───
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

    // mouse parallax
    let mx = 0;
    let my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reducedMotion) window.addEventListener("mousemove", onMouse);
    window.addEventListener("resize", measure);

    // ─── the frame loop ───
    const clock = new THREE.Clock();
    let smoothed = -1; // sentinel: snap to raw on first frame
    let rafId = 0;
    const posAttr = markGeo.getAttribute("position") as THREE.BufferAttribute;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const elapsed = clock.getElapsedTime();
      const rawRaw = (window.scrollY - top) / trackLen;

      // Hard cutoff once we've scrolled past the intro's own container.
      // Without this, the fixed layer keeps painting (even at ~2% opacity
      // the scaled logo card ghosts through into the Frontiers section).
      if (rawRaw >= 1.02) {
        fixedLayer.style.visibility = "hidden";
        smoothed = 1;
        return;
      }
      fixedLayer.style.visibility = "visible";

      const raw = clamp01(rawRaw);
      if (smoothed < 0) smoothed = raw;
      smoothed += (raw - smoothed) * 0.085;
      const p = smoothed;

      // entrance fade (first ~1.2s)
      const introT = clamp01(elapsed / 1.2);
      fixedLayer.style.opacity = String(
        introT * (1 - smoothstep(p, 0.985, 1.0)),
      );

      // formation + part-push
      const formT = reducedMotion ? 1 : smoothstep(p, 0.1, 0.42);
      const push = reducedMotion
        ? 0
        : smoothstep(p, 0.6, 0.66) * (1 - smoothstep(p, 0.66, 0.76)) * 4.2;
      const drift = reducedMotion ? 0 : elapsed;

      for (let i = 0; i < N; i++) {
        const nx =
          noisePos[i * 3] + Math.sin(drift * 0.22 + i * 1.7) * 0.35;
        const ny =
          noisePos[i * 3 + 1] + Math.cos(drift * 0.18 + i * 2.3) * 0.35;
        const nz = noisePos[i * 3 + 2];
        const lx = logoPos[i * 3] + dirXY[i * 2] * push;
        const ly = logoPos[i * 3 + 1] + dirXY[i * 2 + 1] * push;
        const lz = logoPos[i * 3 + 2];
        posAttr.array[i * 3] = nx + (lx - nx) * formT;
        posAttr.array[i * 3 + 1] = ny + (ly - ny) * formT;
        posAttr.array[i * 3 + 2] = nz + (lz - nz) * formT;
      }
      posAttr.needsUpdate = true;

      // slow idle rotation once formed
      markPoints.rotation.y = reducedMotion
        ? 0
        : Math.sin(elapsed * 0.12) * 0.06 * formT;

      // camera
      const cz = reducedMotion ? 36 : cameraZ(p) + (1 - easeOutCubic(introT)) * 30;
      camera.position.set(mx * 2.4, -my * 1.5, cz);
      camera.lookAt(mx * 0.8, -my * 0.5, cz - 40);

      // captions
      for (let c = 0; c < CAPTIONS.length; c++) {
        const el = captionRefs.current[c];
        if (!el) continue;
        const cfg = CAPTIONS[c];
        const o =
          smoothstep(p, cfg.from, cfg.from + 0.035) *
          (1 - smoothstep(p, cfg.to - 0.035, cfg.to));
        const w = clamp01((p - cfg.from) / (cfg.to - cfg.from));
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((0.5 - w) * 26).toFixed(1)}px)`;
        el.style.visibility = o > 0.005 ? "visible" : "hidden";
      }

      // opening title card: the brand mark, front and center at load.
      // As scroll begins it ZOOMS toward the viewer and dissolves into
      // the particle field — the logo is the first beat of the journey.
      if (logoWrapRef.current) {
        const lo = introT * (1 - smoothstep(p, 0.015, 0.075));
        const ls = 1 + smoothstep(p, 0, 0.12) * 2.4;
        logoWrapRef.current.style.opacity = lo.toFixed(3);
        logoWrapRef.current.style.transform = `scale(${ls.toFixed(3)})`;
        logoWrapRef.current.style.visibility = lo > 0.005 ? "visible" : "hidden";
      }
      if (cueRef.current) {
        const co = introT * (1 - smoothstep(p, 0.01, 0.05));
        cueRef.current.style.opacity = co.toFixed(3);
      }

      // skip button fades once the journey is mostly done
      if (skipRef.current) {
        const so = introT * (1 - smoothstep(p, 0.82, 0.92));
        skipRef.current.style.opacity = so.toFixed(3);
        skipRef.current.style.pointerEvents = so > 0.1 ? "auto" : "none";
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measure);
      window.removeEventListener("mousemove", onMouse);
      markGeo.dispose();
      dustGeo.dispose();
      ringGeo.dispose();
      markMat.dispose();
      dustMat.dispose();
      ringMat.dispose();
      sprite.dispose();
      renderer.dispose();
    };
  }, []);

  const skipToContent = () => {
    const el = containerRef.current;
    if (!el) return;
    const target = el.offsetTop + el.offsetHeight - window.innerHeight * 0.9;
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <div ref={containerRef} className="relative" style={{ height: "520vh" }}>
      {/* Fixed cinematic layer — canvas + captions + grain + vignette */}
      <div
        ref={fixedLayerRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ opacity: 0 }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="vignette absolute inset-0" />
        <div className="grain absolute inset-0 opacity-[0.05]" />

        {/* opening title card — brand mark visible from the first frame */}
        <div
          ref={logoWrapRef}
          className="absolute inset-0 flex flex-col items-center justify-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <Logo
            size="xl"
            className="drop-shadow-[0_0_90px_rgba(255,255,255,0.25)]"
          />
          <div className="mt-10 font-mono text-[11px] uppercase tracking-[0.55em] text-white/60">
            The Innovator Projects
          </div>
          <div className="mt-3 h-px w-16 bg-white/25" />
        </div>

        {/* scroll cue, first frame only */}
        <div
          ref={cueRef}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ opacity: 0 }}
        >
          <div className="scroll-hint font-mono text-[9px] uppercase tracking-[0.4em] text-white/50">
            Scroll
          </div>
          <div className="h-12 w-px bg-gradient-to-b from-white/50 to-transparent" />
        </div>

        {/* captions */}
        {CAPTIONS.map((c, i) => (
          <div
            key={i}
            ref={(el) => {
              captionRefs.current[i] = el;
            }}
            className={`absolute inset-x-0 px-6 text-center ${
              c.pos === "center"
                ? "top-1/2 -translate-y-1/2"
                : "bottom-[18vh]"
            }`}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {c.eyebrow && (
              <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-white/40 mb-5">
                {c.eyebrow}
              </div>
            )}
            <div
              className={
                c.big
                  ? "display-xxl text-white text-[clamp(3rem,8.5vw,7.5rem)]"
                  : c.pos === "low"
                    ? "display-xl text-white text-[clamp(2rem,5vw,4rem)]"
                    : "display-xl text-white text-[clamp(1.8rem,4.5vw,3.6rem)] max-w-4xl mx-auto"
              }
            >
              {c.title}
            </div>
            {c.sub && (
              <div className="mt-6 text-white/50 text-base sm:text-lg font-light max-w-xl mx-auto">
                {c.sub}
              </div>
            )}
          </div>
        ))}

        {/* skip affordance */}
        <button
          ref={skipRef}
          type="button"
          onClick={skipToContent}
          className="absolute bottom-8 right-8 font-mono text-[10px] uppercase tracking-[0.32em] text-white/40 hover:text-white transition"
          style={{ opacity: 0 }}
        >
          Skip intro ↓
        </button>
      </div>
    </div>
  );
}
