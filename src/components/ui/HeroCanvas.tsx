"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import {
  SILK_VERTEX_SHADER,
  SILK_FRAGMENT_SHADER,
} from "@/lib/hero-silk";

/**
 * Premium 3D "Akışkan İpek" Hero Canvas (Three.js + custom shader)
 *
 * Özellikler:
 * - Ray-marched implicit yüzeyler (SDF) — gerçek hacim, kırılma, ışık sızıntısı
 * - Domain-warped FBM — organik, sürekli, döngüsüz form değişimi
 * - Anizotropik GGX + Fresnel + SSS — ipeğin karakteristik sheen/parlaması
 * - Katmanlı ışık (key / rim / fill) + sıcak altın/bronz dolgu
 * - Volumetrik sis + ışık huzmeleri
 * - Shader-içi bloom, vignette, kromatik aberasyon, film grain
 * - Mouse/touch etkileşimi + pружиna (inertia) fizik
 * - prefers-reduced-motion desteği (tek statik kare)
 * - Kalite kademeleri: düşük/orta/yüksek (DPR, FBM oktav, march adımları)
 * - FPS tabanlı uyarlamalı kalite düşürme
 * - IntersectionObserver + visibilitychange ile duraklatma
 * - Dinamik import ile lazy-load (SSR güvenli)
 */
interface HeroCanvasProps {
  /** Ek içerik katmanı (başlık, butonlar) için z-index ayrımı */
  children?: React.ReactNode;
  /** Özel className */
  className?: string;
}

export default function HeroCanvas({ children, className }: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);

  // Three.js nesneleri
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const bloomPassRef = useRef<UnrealBloomPass | null>(null);

  // Zaman / animate
  const timeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const fpsHistoryRef = useRef<number[]>([]);

  // Mouse / touch (yumuşatılmış)
  const mouseRef = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });
  const velRef = useRef({ x: 0, y: 0 });
  const activeRef = useRef(0);
  const activeTargetRef = useRef(0);

  // Spring physics constants
  const MOUSE_SPRING = 0.08;
  const MOUSE_DAMP = 0.72;
  const ACTIVE_SPRING = 0.12;
  const ACTIVE_DAMP = 0.65;
  const ACTIVE_DECAY = 0.985; // etkileşim bitince sönümleme

  // Kalite ayarları — window DPR sadece client-side erişilir
  const qualitySettings = useMemo(() => {
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio : 1;
    return {
      low: {
        dpr: 1.0,
        fbmOctaves: 2,
        marchSteps: 56,
        bloom: false,
        grain: false,
      },
      medium: {
        dpr: Math.min(dpr, 1.5),
        fbmOctaves: 4,
        marchSteps: 80,
        bloom: true,
        grain: true,
      },
      high: {
        dpr: Math.min(dpr, 2.0),
        fbmOctaves: 6,
        marchSteps: 104,
        bloom: true,
        grain: true,
      },
    } as const;
  }, []);

  /* ── Reduced motion tespiti ────────────────────────────────────────── */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setReducedMotion(mq.matches);
    handler();
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  /* ── Görünürlük / IntersectionObserver ────────────────────────────── */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "100px", threshold: 0.01 }
    );
    io.observe(el);

    const visHandler = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visHandler);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", visHandler);
    };
  }, []);

  /* ── Mouse / Touch olayları ───────────────────────────────────────── */
  const handlePointerMove = useCallback((x: number, y: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current.targetX = clamp((x - rect.left) / rect.width, 0, 1);
    mouseRef.current.targetY = clamp((y - rect.top) / rect.height, 0, 1);
    activeTargetRef.current = 1;
  }, []);

  const onMouseMove = useCallback(
    (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY),
    [handlePointerMove]
  );

  const onTouchMove = useCallback(
    (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    },
    [handlePointerMove]
  );

  const onMouseLeave = useCallback(() => {
    activeTargetRef.current = 0;
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("mouseleave", onMouseLeave);
    el.addEventListener("touchend", onMouseLeave);
    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("mouseleave", onMouseLeave);
      el.removeEventListener("touchend", onMouseLeave);
    };
  }, [onMouseMove, onTouchMove, onMouseLeave]);

  /* ── Spring update (her frame) ────────────────────────────────────── */
  const updateSprings = useCallback(() => {
    const m = mouseRef.current;
    const dx = m.targetX - m.x;
    const dy = m.targetY - m.y;
    velRef.current.x += dx * MOUSE_SPRING;
    velRef.current.y += dy * MOUSE_SPRING;
    velRef.current.x *= MOUSE_DAMP;
    velRef.current.y *= MOUSE_DAMP;
    m.x += velRef.current.x;
    m.y += velRef.current.y;

    // active spring
    const da = activeTargetRef.current - activeRef.current;
    activeRef.current += da * ACTIVE_SPRING;
    activeRef.current *= ACTIVE_DAMP;
    if (activeTargetRef.current === 0) {
      activeRef.current *= ACTIVE_DECAY;
    }
  }, []);

  /* ── FPS ölçümü + uyarlamalı kalite ───────────────────────────────── */
  const measureFps = useCallback((now: number) => {
    const dt = now - lastFrameRef.current;
    lastFrameRef.current = now;
    const fps = 1000 / dt;
    const hist = fpsHistoryRef.current;
    hist.push(fps);
    if (hist.length > 60) hist.shift();

    // Her 2 saniyede bir kalite ayarla
    if (hist.length === 60) {
      const avg = hist.reduce((a, b) => a + b, 0) / hist.length;
      if (avg < 35 && quality !== "low") setQuality("low");
      else if (avg < 50 && quality === "high") setQuality("medium");
      else if (avg > 55 && quality === "low") setQuality("medium");
      else if (avg > 58 && quality === "medium") setQuality("high");
    }
  }, [quality]);

  /* ── Three.js başlatma ────────────────────────────────────────────── */
  const initThree = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || rendererRef.current) return;

    const { width, height } = container.getBoundingClientRect();
    const s = qualitySettings[quality];

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: quality !== "low",
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(s.dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera (orthographic fullscreen)
    const aspect = width / height;
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    cameraRef.current = cam;

    // Fullscreen quad geometry
    const geom = new THREE.PlaneGeometry(2, 2);

    // ShaderMaterial
    const material = new THREE.ShaderMaterial({
      vertexShader: SILK_VERTEX_SHADER,
      fragmentShader: SILK_FRAGMENT_SHADER,
      uniforms: {
        uRes: { value: new THREE.Vector2(width * s.dpr, height * s.dpr) },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uVel: { value: new THREE.Vector2(0, 0) },
        uActive: { value: 0 },
        uQuality: { value: quality === "low" ? 0.0 : quality === "medium" ? 0.5 : 1.0 },
        uAspect: { value: aspect },
      },
      transparent: true,
      depthWrite: false,
    });
    materialRef.current = material;

    const quad = new THREE.Mesh(geom, material);
    scene.add(quad);

    // Post-processing composer
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, cam));

    // UnrealBloomPass (kaliteye göre)
    if (s.bloom) {
      const bloom = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.38, // strength
        0.55, // radius
        0.72  // threshold
      );
      bloom.renderToScreen = false;
      composer.addPass(bloom);
      bloomPassRef.current = bloom;
    }

    // Output pass (gamma correction handled by renderer)
    composerRef.current = composer;

    // Resize handler
    const onResize = () => {
      const { width: w, height: h } = container.getBoundingClientRect();
      const aspect = w / h;
      renderer.setSize(w, h);
      renderer.setPixelRatio(s.dpr);
      if (materialRef.current) {
        materialRef.current.uniforms.uRes.value.set(w * s.dpr, h * s.dpr);
        materialRef.current.uniforms.uAspect.value = aspect;
      }
      if (composerRef.current) composerRef.current.setSize(w, h);
      if (bloomPassRef.current) bloomPassRef.current.setSize(w, h);
    };

    window.addEventListener("resize", onResize);

    // Cleanup function
    (rendererRef.current as any).__cleanup = () => {
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      material.dispose();
      geom.dispose();
      composer.dispose();
      if (bloomPassRef.current) bloomPassRef.current.dispose();
      rendererRef.current = null;
      composerRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      materialRef.current = null;
      bloomPassRef.current = null;
    };
  }, [quality]);

  /* ── Animasyon döngüsü ────────────────────────────────────────────── */
  const animate = useCallback(
    (now: number) => {
      if (!visible || reducedMotion) {
        // Reduced motion: tek kare render et ve dur
        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      if (!rendererRef.current) {
        initThree();
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      const dt = (now - timeRef.current) * 0.001; // saniye
      timeRef.current = now;

      // Spring update
      updateSprings();

      // Uniform güncelle
      if (materialRef.current) {
        const m = mouseRef.current;
        const v = velRef.current;
        materialRef.current.uniforms.uTime.value = timeRef.current * 0.001;
        materialRef.current.uniforms.uMouse.value.set(m.x, m.y);
        materialRef.current.uniforms.uVel.value.set(v.x * 12, v.y * 12); // ölçek
        materialRef.current.uniforms.uActive.value = activeRef.current;
      }

      // FPS ölç
      measureFps(now);

      // Render via composer (bloom dahil) veya direkt renderer
      if (composerRef.current) {
        composerRef.current.render();
      } else if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      rafRef.current = requestAnimationFrame(animate);
    },
    [initThree, updateSprings, measureFps, visible, reducedMotion]
  );

  /* ── Mount / Unmount ──────────────────────────────────────────────── */
  useEffect(() => {
    setMounted(true);
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const cleanup = (rendererRef.current as any)?.__cleanup;
      if (cleanup) cleanup();
    };
  }, [animate]);

  /* ── Kalite değişince yeniden başlat ──────────────────────────────── */
  useEffect(() => {
    if (!mounted) return;
    const cleanup = (rendererRef.current as any)?.__cleanup;
    if (cleanup) cleanup();
    rafRef.current = requestAnimationFrame(animate);
  }, [quality, animate, mounted]);

  if (!mounted) {
    // SSR: boş placeholder (layout shift önlemek için aspect-ratio container)
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden ${className || ""}`}
        style={{ aspectRatio: "16 / 9", minHeight: "400px" }}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#08251E] to-[#0d3d2e]" />
        {children}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className || ""}`}
      style={{ width: "100%", height: "100%", minHeight: "100vh" }}
      role="img"
      aria-label="Premium akışkan ipek animasyonu — interaktif 3D WebGL arka plan"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ display: "block" }}
      />
      {/* Gradient overlay — metin okunabilirliği için */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,37,30,0.55) 0%, rgba(8,37,30,0.35) 40%, rgba(8,37,30,0.15) 65%, transparent 85%)",
        }}
      />
      {children}
    </div>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}