'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * HeroCanvas — gerçek zamanlı WebGL arka plan animasyonu.
 *
 * Tasarım hedefleri (HeyOz tarzı sinematik 3D):
 *  - Sürekli akan, organik 3B formlar (domain-warped FBM yüzey alanı)
 *  - Derinlik: yüzey normaline dayalı ışık, specular, fresnel (cam/ipek)
 *  - Koyu orman yeşili + şampanya altını paleti
 *  - Mouse/dokunma ile yüzey bükülmesi, ışık takibi, dalga/ripple efektleri
 *  - Mobil uyum: düşük çözünürlük / düşük FPS bütçesi, uyarlanabilir kalite
 *  - prefers-reduced-motion desteği ve WebGL yoksa CSS fallback
 *
 * Not: Ağır kütüphane (three.js) kullanılmaz; tek bir fragment shader ile
 * tüm sahne hesaplanır. Katman `pointer-events: none` olduğu için butonlar
 * ve sayfa kaydırması etkilenmez.
 */

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;      // ekran uzayında 0..1 (sol-alt köşe = 0,0)
uniform float uActive;     // imleç/ilk etkileşim yoğunluğu (0..1)
uniform vec4  uRipples[5]; // xy = merkez (0..1 ekran), z = yaş (sn), w = güç
uniform float uQuality;    // 0..1 → fbm oktav sayısı

const vec3 DEEP       = vec3(0.078, 0.180, 0.153); // #142E27 koyu orman yeşili
const vec3 FOREST_MID = vec3(0.106, 0.243, 0.204);
const vec3 GOLD       = vec3(0.773, 0.655, 0.490); // #C5A77D şampanya
const vec3 GOLD_LIGHT = vec3(0.831, 0.729, 0.588);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Düşük maliyetli, sonsuz akışlı (periyodik olmayan) fraktal gürültü
float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    if (float(i) > uQuality * 4.0) break;
    v += amp * vnoise(p);
    p = rot * p * 2.02 + 11.7;
    amp *= 0.5;
  }
  return v;
}

// Yüzey alanı: akışkan form + imleç bükmesi + dokunma dalgaları
float scene(vec2 p, float t, vec2 mp) {
  // organik akış (domain warp) — formların sürekli şekil değiştirmesi
  vec2 q = p;
  q += 0.30 * vec2(
    vnoise(p * 1.10 + vec2(t * 0.055, -t * 0.040)),
    vnoise(p * 1.10 + vec2(4.70, 2.30) + vec2(-t * 0.045, t * 0.060))
  );

  float f = fbm(q * 1.70 + vec2(t * 0.045, t * 0.028));
  float g = fbm(q * 3.40 - vec2(t * 0.075, t * 0.020));
  float h = f * 0.72 + g * 0.28;

  // İmleç yakınında yüzeyin bükülmesi ve dalgalanması
  vec2 d = p - mp;
  float dist = length(d);
  float infl = exp(-dist * dist * 3.2) * uActive;
  h += infl * sin(dist * 10.0 - t * 3.2) * 0.075;

  // Dokunma / tıklama ripple'ları — yayılan sıvı dalgaları
  for (int i = 0; i < 5; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.001) continue;
    vec2 rd = p - r.xy;
    float rr = length(rd);
    float wave = sin(rr * 12.0 - r.z * 6.5) * exp(-rr * 1.7) * exp(-r.z * 2.1) * r.w;
    h += wave * 0.085;
  }

  return h;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (frag - 0.5 * uRes) / uRes.y;   // yukarı doğru, en-boy düzeltilmiş

  float t = uTime;

  // İmleç → sahne uzayı (y ekseni ters çevrilir) ve perspektif paralaksı
  vec2 mp = (uMouse - 0.5) * vec2(aspect, 1.0);
  mp.y = -mp.y;

  vec2 pp = p + mp * 0.10 * uActive;

  // Yüzey normali (sonlu farklar)
  float e = 0.0045;
  float h  = scene(pp, t, mp);
  float hx = scene(pp + vec2(e, 0.0), t, mp);
  float hy = scene(pp + vec2(0.0, e), t, mp);
  vec3 n = normalize(vec3((hx - h) * 0.55, (hy - h) * 0.55, 1.0));

  // Işık imleci takip eder → perspektif ve aydınlık değişir
  vec3 L = normalize(vec3(mp * 0.75 * (0.35 + 0.65 * uActive), 0.90));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 Hv = normalize(L + V);

  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, Hv), 0.0, 1.0), 46.0);
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);

  // İpek / cam yüzeylerde kaydırmalı altın parlama
  float sheen = smoothstep(0.42, 0.86, h);
  float glint = pow(smoothstep(0.55, 1.0, h), 2.0);

  vec3 col = mix(DEEP * 0.42, FOREST_MID, clamp(h * 1.25, 0.0, 1.0));
  col += GOLD * sheen * 0.22;
  col += GOLD_LIGHT * spec * (0.35 + 0.65 * sheen) * 0.85;
  col += GOLD * fres * 0.30;
  col += GOLD_LIGHT * glint * 0.12;

  // Form üzerinde ışık/gölge — derinlik
  col *= 0.52 + 0.58 * diff;

  // Derinlik: uzaklaştıkça koyulaşan arka plan + hafif dikey derinlik gradyanı
  float depth = smoothstep(-0.9, 0.9, p.y);
  col = mix(col * 0.78, col * 1.06, depth);

  // Vignette — sinematik kadraj
  vec2 v = p / vec2(aspect * 0.72, 0.92);
  float vig = smoothstep(1.55, 0.25, length(v));
  col *= 0.55 + 0.45 * vig;

  // Çok hafif film grain — bant oluşumunu engeller
  float grain = hash(frag + fract(t) * 137.0) - 0.5;
  col += grain * 0.012;

  gl_FragColor = vec4(col, 1.0);
}
`;

interface Ripple {
  x: number;
  y: number;
  age: number;
  strength: number;
}

const RIPPLE_COUNT = 5;

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const gl =
      (canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null) ??
      (canvas.getContext('experimental-webgl', { alpha: false, antialias: false, depth: false }) as WebGLRenderingContext | null);

    if (!gl) {
      setSupported(false);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[HeroCanvas] shader hatası:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setSupported(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setSupported(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[HeroCanvas] program hatası:', gl.getProgramInfoLog(program));
      setSupported(false);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uActive = gl.getUniformLocation(program, 'uActive');
    const uQuality = gl.getUniformLocation(program, 'uQuality');
    const uRipples = gl.getUniformLocation(program, 'uRipples[0]');

    // ── Kalite / performans bütçesi ───────────────────────────────────────
    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
    const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const lowPower = isMobile || isCoarsePointer;

    let renderScale = lowPower ? 0.55 : 1.0;
    const maxPixels = lowPower ? 520_000 : 1_900_000;
    let quality = lowPower ? 0.45 : 0.85;

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Boyutlandırma ─────────────────────────────────────────────────────
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const cssW = Math.max(1, Math.floor(rect.width));
      const cssH = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.4 : 1.6);

      let s = renderScale * dpr;
      const pixels = cssW * cssH * s * s;
      if (pixels > maxPixels) s = Math.sqrt(maxPixels / (cssW * cssH));

      const w = Math.max(1, Math.floor(cssW * s));
      const h = Math.max(1, Math.floor(cssH * s));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      gl.viewport(0, 0, w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    // ── İşaretçi / dokunma fiziği ─────────────────────────────────────────
    const mouse = { x: 0.5, y: 0.5 };       // hedef (0..1 ekran uzayı)
    const smooth = { x: 0.5, y: 0.5 };     // yumuşatılmış (shader'a gider)
    const vel = { x: 0, y: 0 };
    let flick = { x: 0, y: 0 };             // bırakma sonrası atalet
    let active = 0;
    let hovering = false;
    let lastMove = 0;
    let lastRipple = 0;

    const ripples: Ripple[] = Array.from({ length: RIPPLE_COUNT }, () => ({
      x: 0.5,
      y: 0.5,
      age: 99,
      strength: 0,
    }));

    const toScreen = (clientX: number, clientY: number) => {
      const rect = wrap.getBoundingClientRect();
      return {
        x: Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width))),
        y: Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height))),
      };
    };

    const addRipple = (x: number, y: number, strength: number) => {
      // En yaşlı/zayıf slotu yenile
      let slot = 0;
      let worst = Infinity;
      for (let i = 0; i < RIPPLE_COUNT; i++) {
        const score = ripples[i].strength * Math.exp(-ripples[i].age * 2.1);
        if (score < worst) {
          worst = score;
          slot = i;
        }
      }
      ripples[slot] = { x, y, age: 0, strength };
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = toScreen(e.clientX, e.clientY);
      vel.x = pos.x - mouse.x;
      vel.y = pos.y - mouse.y;
      mouse.x = pos.x;
      mouse.y = pos.y;
      hovering = true;
      lastMove = performance.now();

      // Sürüklerken (dokunma) aralıklı sıvı dalgaları
      if (e.pointerType !== 'mouse') {
        const now = performance.now();
        if (now - lastRipple > 110) {
          addRipple(pos.x, pos.y, 0.55);
          lastRipple = now;
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = toScreen(e.clientX, e.clientY);
      mouse.x = pos.x;
      mouse.y = pos.y;
      lastMove = performance.now();
      addRipple(pos.x, pos.y, e.pointerType === 'mouse' ? 0.85 : 1.0);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      // Dokunma bırakıldı: hareket ataletiyle devam etsin
      flick.x = vel.x * 26;
      flick.y = vel.y * 26;
    };

    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !e.relatedTarget) {
        hovering = false;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointerout', onPointerOut, { passive: true });

    // ── Animasyon döngüsü ─────────────────────────────────────────────────
    let raf = 0;
    let running = true;
    let start = performance.now();
    let elapsed = 0;
    let lastFrame = start;

    // Uyarlanabilir çözünürlük: FPS düşerse kaliteyi kademeli azalt
    let frameAcc = 0;
    let frameCount = 0;

    const rippleUniform = new Float32Array(RIPPLE_COUNT * 4);

    const renderFrame = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      elapsed += dt;

      // Bırakma ataleti
      if (Math.abs(flick.x) > 0.0005 || Math.abs(flick.y) > 0.0005) {
        mouse.x = Math.min(1, Math.max(0, mouse.x + flick.x * dt));
        mouse.y = Math.min(1, Math.max(0, mouse.y + flick.y * dt));
        flick.x *= 0.94;
        flick.y *= 0.94;
      }

      // Yumuşatma (doğal fizik hissi)
      const k = 1 - Math.exp(-dt * 7.0);
      smooth.x += (mouse.x - smooth.x) * k;
      smooth.y += (mouse.y - smooth.y) * k;

      // Etkinlik: etkileşim sonrası yavaşça sönümlenir
      const sinceMove = now - lastMove;
      const targetActive = hovering || sinceMove < 2600 ? 1 : 0.25;
      active += (targetActive - active) * (1 - Math.exp(-dt * 2.2));

      // Ripple yaşlanması
      for (const r of ripples) {
        if (r.strength > 0) {
          r.age += dt;
          r.strength = Math.max(0, r.strength - dt * 0.16);
        }
      }

      for (let i = 0; i < RIPPLE_COUNT; i++) {
        const r = ripples[i];
        rippleUniform[i * 4 + 0] = r.x;
        rippleUniform[i * 4 + 1] = r.y;
        rippleUniform[i * 4 + 2] = r.age;
        rippleUniform[i * 4 + 3] = r.strength;
      }

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, smooth.x, smooth.y);
      gl.uniform1f(uActive, active);
      gl.uniform1f(uQuality, quality);
      gl.uniform4fv(uRipples, rippleUniform);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Uyarlanabilir çözünürlük
      frameAcc += now - (frameCount === 0 ? now : lastFrame);
      frameCount++;
      if (frameCount >= 30) {
        const avg = frameAcc / frameCount;
        frameAcc = 0;
        frameCount = 0;
        if (avg > 26 && renderScale > 0.34) {
          renderScale = Math.max(0.34, renderScale * 0.82);
          quality = Math.max(0.2, quality * 0.85);
          resize();
        } else if (avg < 13 && renderScale < (lowPower ? 0.75 : 1.0)) {
          renderScale = Math.min(lowPower ? 0.75 : 1.0, renderScale * 1.08);
          resize();
        }
      }

      raf = requestAnimationFrame(renderFrame);
    };

    if (reducedMotion) {
      // Sabit kare — hareket yok, sadece estetik zemin
      elapsed = 12.0;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, 0.5, 0.5);
      gl.uniform1f(uActive, 0.25);
      gl.uniform1f(uQuality, quality);
      gl.uniform4fv(uRipples, rippleUniform);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      raf = requestAnimationFrame(renderFrame);
    }

    // Sekme görünmez olduğunda GPU'yu boşalt
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reducedMotion) {
        running = true;
        lastFrame = performance.now();
        raf = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Hero görünür alan dışındayken durdur
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (!reducedMotion) {
          if (inView && !running) {
            running = true;
            lastFrame = performance.now();
            raf = requestAnimationFrame(renderFrame);
          } else if (!inView && running) {
            running = false;
            cancelAnimationFrame(raf);
          }
        }
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      running = false;
      cancelAnimationFrame(raf);
      setSupported(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointerout', onPointerOut);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0 -z-10 w-full h-full" aria-hidden="true">
      {supported ? (
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
          style={{ pointerEvents: 'none' }}
        />
      ) : (
        /* WebGL yoksa: hafif, soğuk yeşil degrade fallback */
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 90% at 30% 20%, #1E4A3D 0%, rgba(20,46,39,0) 60%),' +
              'radial-gradient(90% 80% at 75% 70%, #24493C 0%, rgba(20,46,39,0) 65%),' +
              'linear-gradient(180deg, #142E27 0%, #0F241E 100%)',
          }}
        />
      )}
    </div>
  );
}

export default HeroCanvas;
