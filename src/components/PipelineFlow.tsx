"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/*
 * Hero background: data flowing through pipelines.
 * Streams start spread out on the left (many sources) and merge into one
 * stream leaving at the bottom right. A few red "bad records" are dropped
 * at a checkpoint halfway along, like a validation step.
 * At night (data-sky="night" on <html>) the colours glow and stars appear.
 */

const STREAMS = 7;
const SAMPLES = 160; // points sampled along each curve, for cheap lookups
const STARS = 220;
const CHECKPOINT = 0.55; // where bad records are rejected, as a fraction of the path

const PALETTE = {
  day: { line: "#15233b", lineOpacity: 0.1, good: ["#15233b", "#b8862f"], bad: "#b4413a" },
  night: { line: "#e9eef1", lineOpacity: 0.07, good: ["#e2b765", "#e9eef1"], bad: "#ff6b5e" },
};

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (12.0 / -mv.z);
    vAlpha = aAlpha;
    vColor = aColor;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function pointsMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: { uPixelRatio: { value: 1 }, uOpacity: { value: 1 } },
  });
}

type Particle = { stream: number; t: number; speed: number; bad: boolean; tone: number };

export function PipelineFlow() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const perStream = small ? 22 : 40;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the plain gradient background stays
    }
    const pixelRatio = Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0, 10);

    // Lines (the pipes)
    const lineMaterial = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const lines: THREE.Line[] = [];
    let samples: THREE.Vector3[][] = [];

    // Particles (the records)
    const particles: Particle[] = [];
    for (let s = 0; s < STREAMS; s++) {
      for (let i = 0; i < perStream; i++) {
        particles.push({
          stream: s,
          t: Math.random(),
          speed: 0.035 + Math.random() * 0.035,
          bad: Math.random() < 0.1,
          tone: Math.random() < 0.3 ? 1 : 0,
        });
      }
    }
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particles.length * 3);
    const pAlpha = new Float32Array(particles.length);
    const pColor = new Float32Array(particles.length * 3);
    const pSize = new Float32Array(particles.length).map(() => 3 + Math.random() * 3);
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("aAlpha", new THREE.BufferAttribute(pAlpha, 1));
    pGeo.setAttribute("aColor", new THREE.BufferAttribute(pColor, 3));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
    const pMat = pointsMaterial();
    pMat.uniforms.uPixelRatio.value = pixelRatio;
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    scene.add(points);

    // Stars (night only)
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(STARS * 3);
    const sAlpha = new Float32Array(STARS);
    const sColor = new Float32Array(STARS * 3);
    const sSize = new Float32Array(STARS).map(() => 2 + Math.random() * 4);
    const sPhase = new Float32Array(STARS).map(() => Math.random() * Math.PI * 2);
    const starTint = [new THREE.Color("#e9eef1"), new THREE.Color("#e2b765")];
    for (let i = 0; i < STARS; i++) {
      const c = starTint[Math.random() < 0.25 ? 1 : 0];
      sColor.set([c.r, c.g, c.b], i * 3);
    }
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute("aAlpha", new THREE.BufferAttribute(sAlpha, 1));
    sGeo.setAttribute("aColor", new THREE.BufferAttribute(sColor, 3));
    sGeo.setAttribute("aSize", new THREE.BufferAttribute(sSize, 1));
    const sMat = pointsMaterial();
    sMat.uniforms.uPixelRatio.value = pixelRatio;
    sMat.uniforms.uOpacity.value = 0;
    const stars = new THREE.Points(sGeo, sMat);
    stars.frustumCulled = false;
    scene.add(stars);

    // Build the pipes and star field to fit the current viewport
    function build(width: number, height: number) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const halfW = halfH * camera.aspect;

      lines.forEach((l) => {
        scene.remove(l);
        l.geometry.dispose();
      });
      lines.length = 0;
      samples = [];

      // Streams funnel down on the left (behind the photo), then run along the
      // bottom strip under the text, so they never cross the headline or copy.
      const end = new THREE.Vector3(halfW * 1.25, -halfH * 0.86, 0);
      for (let s = 0; s < STREAMS; s++) {
        const k = s / (STREAMS - 1); // 0..1, top to bottom
        const startY = halfH * (0.9 - k * 1.8);
        const z = -2.5 + (s % 3) * 1.2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-halfW * 1.25, startY, z),
          new THREE.Vector3(-halfW * 0.75, startY * 0.6 - halfH * 0.2 + Math.sin(s * 1.7) * 0.3, z * 0.8),
          new THREE.Vector3(-halfW * 0.3, -halfH * (0.66 + k * 0.14), z * 0.5),
          new THREE.Vector3(halfW * 0.4, -halfH * (0.84 + (k - 0.5) * 0.08), z * 0.2),
          end,
        ]);
        const pts = curve.getSpacedPoints(SAMPLES);
        samples.push(pts);
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMaterial);
        lines.push(line);
        scene.add(line);
      }

      for (let i = 0; i < STARS; i++) {
        sPos.set(
          [(Math.random() * 2 - 1) * halfW * 1.6, (Math.random() * 1.2 - 0.2) * halfH * 1.6, -8 - Math.random() * 4],
          i * 3,
        );
      }
      sGeo.attributes.position.needsUpdate = true;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
    }

    // Day / night colours
    let night = false;
    function applySky() {
      night = document.documentElement.dataset.sky === "night";
      const p = night ? PALETTE.night : PALETTE.day;
      lineMaterial.color.set(p.line);
      lineMaterial.opacity = p.lineOpacity;
      const good = p.good.map((c) => new THREE.Color(c));
      const bad = new THREE.Color(p.bad);
      particles.forEach((pt, i) => {
        const c = pt.bad ? bad : good[pt.tone];
        pColor.set([c.r, c.g, c.b], i * 3);
      });
      pGeo.attributes.aColor.needsUpdate = true;
      pMat.blending = night ? THREE.AdditiveBlending : THREE.NormalBlending;
      pMat.needsUpdate = true;
      sMat.blending = THREE.AdditiveBlending;
    }

    function step(dt: number, time: number) {
      particles.forEach((pt, i) => {
        pt.t += pt.speed * dt;
        if (pt.t >= 1) {
          pt.t -= 1;
          pt.bad = Math.random() < 0.1;
        }
        const path = samples[pt.stream];
        const f = pt.t * SAMPLES;
        const a = path[Math.floor(f)];
        const b = path[Math.min(Math.floor(f) + 1, SAMPLES)];
        const m = f - Math.floor(f);
        pPos[i * 3] = a.x + (b.x - a.x) * m;
        pPos[i * 3 + 1] = a.y + (b.y - a.y) * m;
        pPos[i * 3 + 2] = a.z + (b.z - a.z) * m;

        // fade in at the source, fade out at the exit; bad records vanish at the checkpoint
        let alpha = Math.min(1, pt.t * 8) * Math.min(1, (1 - pt.t) * 8);
        if (pt.bad) alpha *= THREE.MathUtils.clamp((CHECKPOINT - pt.t) * 12, 0, 1);
        pAlpha[i] = alpha * (night ? 0.9 : 0.7);
      });
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.aAlpha.needsUpdate = true;
      if (night) {
        for (let i = 0; i < STARS; i++) sAlpha[i] = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.3 + sPhase[i]));
        sGeo.attributes.aAlpha.needsUpdate = true;
      }
      // stars ease in or out when the sky changes
      const target = night ? 1 : 0;
      sMat.uniforms.uOpacity.value += (target - sMat.uniforms.uOpacity.value) * Math.min(1, dt * 2);
    }

    // Gentle parallax from the pointer
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };

    let frame = 0;
    let last = performance.now();
    let visible = true;
    let io: IntersectionObserver | undefined;
    function loop(now: number) {
      const dt = THREE.MathUtils.clamp((now - last) / 1000, 0, 0.05);
      last = now;
      step(dt, now / 1000);
      camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
      camera.position.y += (-pointer.y * 0.5 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    }

    const resize = () => build(host.clientWidth || 1, host.clientHeight || 1);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    applySky();

    const skyObserver = new MutationObserver(applySky);
    skyObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sky"] });

    if (reduce) {
      // One still frame: the scene without movement
      step(0, 0);
      if (night) sMat.uniforms.uOpacity.value = 1;
      renderer.render(scene, camera);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      // Only animate while the hero is on screen
      io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !visible) {
          visible = true;
          last = performance.now();
          frame = requestAnimationFrame(loop);
        } else if (!entry.isIntersecting && visible) {
          visible = false;
          cancelAnimationFrame(frame);
        }
      });
      io.observe(host);
      frame = requestAnimationFrame(loop);
    }

    // Fade the canvas in once the first frame is drawn
    requestAnimationFrame(() => host.classList.add("opacity-100"));

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      skyObserver.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onPointer);
      lines.forEach((l) => l.geometry.dispose());
      lineMaterial.dispose();
      pGeo.dispose();
      pMat.dispose();
      sGeo.dispose();
      sMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-1000"
    />
  );
}
