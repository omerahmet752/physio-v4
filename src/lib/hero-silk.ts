/**
 * Hero "Akışkan İpek" shader kaynakları.
 *
 * Tasarım konsepti:
 *   Premium 3D akışkan ipek + şampanya altın ışık.
 *   Derin orman yeşili (#08251E) zemin üzerinde katmanlı, yarı saydam
 *   ipek/ribbon formları; sıcak bronz ve şampanya altını yansımaları.
 *
 * Teknik:
 *   - Ray-marched implicit yüzeyler (SDF) — gerçek hacim, ışık kırılması
 *   - Domain-warped FBM — organik, sürekli, döngüsüz form değişimi
 *   - Anizotropik GGX specular — ipeğin karakteristik "sheen" parlaması
 *   - Fresnel kenar aydınlatması — yarı saydam formlarda kalınlık hissi
 *   - Katmanlı ışık (key / rim / fill) + sıcak altın dolgu ışığı
 *   - Volumetrik sis + ışık huzmeleri (god rays)
 *   - SSS yaklaşımı (kenardan sızan ışık)
 *   - Kromatik aberasyon, film grain, sinematik vignette
 */

/** Fullscreen quad için vertex shader */
export const SILK_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/**
 * Ana fragment shader.
 *
 * Uniform'lar:
 *   uTime       — saniye cinsinden zaman (döngüsüz, sürekli)
 *   uRes        — piksel çözünürlüğü
 *   uMouse      — yumuşatılmış imleç/dokunma konumu (0..1 ekran)
 *   uVel        — imleç hızı (0..1) — dalga şiddeti
 *   uActive     — etkileşim yoğunluğu (0..1)
 *   uQuality    — 0..1 kalite kademesi (fbm oktav, march adımı, efektler)
 *   uAspect     — en-boy oranı
 */
export const SILK_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;
uniform vec2  uVel;
uniform float uActive;
uniform float uQuality;

varying vec2 vUv;

const float PI = 3.141592653589793;

/* ── Palet ────────────────────────────────────────────────────────────── */
const vec3 BASE_DEEP   = vec3(0.031, 0.145, 0.118); // #08251E koyu orman yeşili
const vec3 BASE_MID    = vec3(0.055, 0.196, 0.157);
const vec3 SILK_TINT   = vec3(0.941, 0.906, 0.847); // sıcak ipek beyazı
const vec3 GOLD        = vec3(0.788, 0.663, 0.478); // #C9A97A şampanya altını
const vec3 GOLD_HOT    = vec3(1.000, 0.898, 0.722); // parlak altın
const vec3 BRONZE      = vec3(0.478, 0.310, 0.180); // sıcak bronz
const vec3 BRONZE_HOT  = vec3(0.741, 0.494, 0.278);

/* ── Hash / gürültü ──────────────────────────────────────────────────── */
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash21(i.xy + i.z * 37.13);
  float n100 = hash21(i.xy + vec2(1.0, 0.0) + i.z * 37.13);
  float n010 = hash21(i.xy + vec2(0.0, 1.0) + i.z * 37.13);
  float n110 = hash21(i.xy + vec2(1.0, 1.0) + i.z * 37.13);
  float n001 = hash21(i.xy + (i.z + 1.0) * 37.13);
  float n101 = hash21(i.xy + vec2(1.0, 0.0) + (i.z + 1.0) * 37.13);
  float n011 = hash21(i.xy + vec2(0.0, 1.0) + (i.z + 1.0) * 37.13);
  float n111 = hash21(i.xy + vec2(1.0, 1.0) + (i.z + 1.0) * 37.13);
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

/* ── FBM (döngüsüz domain rotasyonu) ─────────────────────────────────── */
const mat2 ROT = mat2(0.8090, 0.5878, -0.5878, 0.8090);

float fbm2(vec2 p, float t) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = ROT;
  for (int i = 0; i < 6; i++) {
    if (float(i) >= 2.0 + uQuality * 4.0) break;
    v += amp * noise2(p);
    p = rot * p * 2.02 + vec2(7.31, 13.17) + vec2(t * 0.021, -t * 0.014);
    amp *= 0.52;
  }
  return v;
}

float fbm3(vec3 p) {
  float v = 0.0;
  float amp = 0.5;
  mat3 rot = mat3(
     0.00,  0.80,  0.60,
    -0.80,  0.36, -0.48,
    -0.60, -0.48,  0.64
  );
  for (int i = 0; i < 5; i++) {
    if (float(i) >= 2.0 + uQuality * 3.0) break;
    v += amp * noise3(p);
    p = rot * p * 2.03 + vec3(11.7, 29.1, 43.5);
    amp *= 0.52;
  }
  return v;
}

/* ── Domain warp: organik akış formları ─────────────────────────────── */
vec3 warp3(vec3 p, float t) {
  vec3 q = vec3(
    fbm2(p.xy + vec2(0.0, 0.0) + t * 0.013, t),
    fbm2(p.xy + vec2(5.2, 1.3) + t * 0.017, t),
    fbm2(p.xy + vec2(2.8, 7.9) - t * 0.011, t)
  );
  return p + (q - 0.5) * 1.15;
}

/* ── İpek ribbon SDF ─────────────────────────────────────────────────── */
/* Katman 0: büyük ana akış formu
   Katman 1: orta bölünen kıvrım
   Katlan 2: ince, hızlı alt akış
   (değer < 0 → yüzeyin içinde, > 0 → boşluk)                        */
float silkField(vec3 p, float t, float layer) {
  float lz = p.z + t * (0.16 + layer * 0.09);
  float ly = p.y + t * (0.07 + layer * 0.045);
  float lx = p.x - t * (0.05 + layer * 0.03);

  // İnce domain warp — akışkan ipeğin kıvrımları
  float w = fbm3(vec3(lx * 0.85, ly * 0.85, lz * 0.55)) - 0.5;
  lx += w * (0.95 + layer * 0.35);
  ly += (fbm3(vec3(lx * 0.6 + 3.1, ly * 0.6, lz * 0.4)) - 0.5) * 0.75;

  // Ana akış yüzeyi: eğimli dalgalı yüzey
  float surface = lz - (0.62 * sin(lx * 1.05 + t * 0.21 + layer * 1.7)
                      + 0.34 * sin(lx * 2.30 - t * 0.14 + layer * 2.9)
                      + 0.17 * sin(ly * 1.70 + t * 0.10));

  // Yatay sönümleme: form ekran dışına doğru incelir
  float falloff = 1.0 - smoothstep(1.1, 3.4, length(vec2(lx, ly)));

  return surface * falloff;
}

/* Birleşik sahne SDF'si — smooth-union ile formlar akışlı birleşir */
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float mapScene(vec3 p, float t) {
  float d0 = silkField(p, t, 0.0);
  float d1 = silkField(p + vec3(0.9, -0.55, 0.75), t * 1.13, 1.0);
  float d2 = silkField(p + vec3(-1.3, 0.85, 1.45), t * 0.89, 2.0);

  float d = smin(d0, d1, 0.55);
  d = smin(d, d2, 0.42);
  return d;
}

/* Sahne rengini katman bazında ayırt etmek için "hangi katman" bilgisi */
vec2 mapSceneId(vec3 p, float t) {
  float d0 = silkField(p, t, 0.0);
  float d1 = silkField(p + vec3(0.9, -0.55, 0.75), t * 1.13, 1.0);
  float d2 = silkField(p + vec3(-1.3, 0.85, 1.45), t * 0.89, 2.0);

  float d = smin(d0, d1, 0.55);
  float dF = smin(d, d2, 0.42);

  float id = 0.0;
  if (d1 < d0) id = 1.0;
  if (d2 < min(d0, d1)) id = 2.0;
  return vec2(dF, id);
}

/* ── Normal hesabı (sonlu farklar) ──────────────────────────────────── */
vec3 calcNormal(vec3 p, float t, float e) {
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapScene(p + k.xyy * e, t) +
    k.yyx * mapScene(p + k.yyx * e, t) +
    k.yxy * mapScene(p + k.yxy * e, t) +
    k.xxx * mapScene(p + k.xxx * e, t)
  );
}

/* ── Anizotropik GGX specular ───────────────────────────────────────── */
float ggxAniso(float ndoth, float toh, float boh, float ax, float ay) {
  float a2 = ax * ay;
  vec3 v = vec3(ay * toh, ax * boh, a2 * ndoth);
  float v2 = dot(v, v);
  float w2 = a2 / max(v2, 1e-6);
  return a2 * w2 * w2 * (1.0 / PI);
}

/* ── Fresnel ─────────────────────────────────────────────────────────── */
float fresnelSchlick(float cosT, float f0) {
  return f0 + (1.0 - f0) * pow(clamp(1.0 - cosT, 0.0, 1.0), 5.0);
}

/* ── Işık yönleri ────────────────────────────────────────────────────── */
/* Mouse'a göre hareket eden key light */
vec3 keyLightDir(vec2 mouse, float t, float aspect) {
  vec2 lp = (mouse - 0.5) * vec2(aspect, 1.0);
  lp.y = -lp.y;
  float wobble = 0.16 * sin(t * 0.11);
  return normalize(vec3(lp.x * 0.78 + wobble, lp.y * 0.62 + 0.18, 0.92));
}

/* Sabit sıcak bronz dolgu (arkadan) */
vec3 bronzeLightDir(float t) {
  return normalize(vec3(
    -0.52 + 0.10 * sin(t * 0.07),
     0.30 + 0.09 * cos(t * 0.09),
     0.66
  ));
}

/* Altın rim light (üstten-yan) */
vec3 rimLightDir(float t) {
  return normalize(vec3(
     0.24 * cos(t * 0.06),
     0.86,
     0.34
  ));
}

/* ── Ana ─────────────────────────────────────────────────────────────── */
void main() {
  vec2 frag = gl_FragCoord.xy;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (frag - 0.5 * uRes) / uRes.y;
  p.y = -p.y;

  float t = uTime;

  /* Kamera: hafif perspektif, mouse'a bağlı yörünge */
  vec2 mouse = uMouse;
  vec2 mp = (mouse - 0.5) * vec2(aspect, 1.0);
  mp.y = -mp.y;

  float camRot = (mouse.x - 0.5) * 0.22 * uActive;
  float cr = cos(camRot), sr = sin(camRot);
  vec2 pr = vec2(p.x * cr - p.y * sr, p.x * sr + p.y * cr);

  /* Kamera yörüngesi — sürekli, döngüsüz salınım */
  vec3 ro = vec3(
    0.10 * sin(t * 0.043) + mp.x * 0.28 * uActive,
    0.16 * cos(t * 0.037) + mp.y * 0.22 * uActive,
    2.35 + 0.14 * sin(t * 0.029)
  );

  vec3 ta = vec3(mp.x * 0.16 * uActive, mp.y * 0.13 * uActive, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(pr.x * uu + pr.y * vv + 1.75 * ww);

  /* Ray-march */
  float travel = 0.0;
  float d;
  vec2 hitId = vec2(-1.0, 0.0);
  bool hit = false;

  int maxSteps = int(mix(56.0, 104.0, uQuality));
  float maxDist = 6.2;

  for (int i = 0; i < 104; i++) {
    if (i >= maxSteps) break;
    vec3 pos = ro + rd * travel;
    vec2 res = mapSceneId(pos, t);
    d = res.x;
    if (d < 0.0022 * travel + 0.0016) {
      hit = true;
      hitId = res;
      break;
    }
    travel += max(d * 0.72, 0.006);
    if (travel > maxDist) break;
  }

  /* ── Zemin / atmosfer ─────────────────────────────────────────────── */
  /* Derin orman yeşili taban + dikey derinlik gradyanı */
  float depthGrad = smoothstep(-1.1, 1.1, p.y);
  vec3 col = mix(BASE_DEEP * 0.42, BASE_MID * 0.80, depthGrad);

  /* Arkada yumuşak ışık halesi (altın) */
  float halo = exp(-length(pr - vec2(mp.x * 0.25, 0.12 + mp.y * 0.18)) * 1.55);
  col += BRONZE * halo * 0.20;
  col += GOLD * exp(-length(pr) * 2.2) * 0.045;

  /* ── Yüzey varsa: ipek malzeme ────────────────────────────────────── */
  if (hit) {
    vec3 pos = ro + rd * travel;
    float eps = 0.0035 + 0.004 * (1.0 - uQuality);
    vec3 n = calcNormal(pos, t, eps);

    vec3 V = -rd;
    vec3 L1 = keyLightDir(uMouse, t, aspect);
    vec3 L2 = bronzeLightDir(t);
    vec3 L3 = rimLightDir(t);

    /* Anizotropik ipek sheen */
    float ax = 0.22 + 0.10 * sin(t * 0.13);
    float ay = 0.52 + 0.08 * cos(t * 0.11);

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    vec3 H3 = normalize(L3 + V);

    float ndh1 = max(dot(n, H1), 0.0);
    float ndh2 = max(dot(n, H2), 0.0);
    float ndh3 = max(dot(n, H3), 0.0);

    float spec1 = ggxAniso(ndh1, dot(H1, V), dot(H1, n), ax, ay);
    float spec2 = ggxAniso(ndh2, dot(H2, V), dot(H2, n), ax, ay);
    float spec3 = ggxAniso(ndh3, dot(H3, V), dot(H3, n), ax, ay);

    /* Diffuse */
    float diff1 = max(dot(n, L1), 0.0);
    float diff2 = max(dot(n, L2), 0.0);
    float diff3 = max(dot(n, L3), 0.0);

    /* Fresnel — yarı saydam kenar */
    float f0 = 0.045;
    float fres = fresnelSchlick(max(dot(n, V), 0.0), f0);

    /* SSS: arka taraftan sızan ışık (ipeğin karakteriği) */
    float back = pow(clamp(dot(V, -L1) * 0.5 + 0.5, 0.0, 1.0), 3.0);
    float sss = back * max(dot(n, -L1) * 0.5 + 0.5, 0.0, 1.0) * 0.35;

    /* Katman bazlı malzeme tonu */
    float layerMix = hitId.y;
    vec3 silkBase = mix(SILK_TINT * 0.42, SILK_TINT * 0.66, layerMix * 0.5);

    /* Ana ışık katkısı */
    vec3 lit = vec3(0.0);
    lit += SILK_TINT * diff1 * 0.30;
    lit += BRONZE_HOT * diff2 * 0.34;
    lit += GOLD * diff3 * 0.20;

    /* Speküler — ipek sheen (soğuk-beyaz) + altın (key) + bronz (fill) */
    lit += SILK_TINT * spec1 * 1.55;
    lit += GOLD_HOT * spec2 * 1.25;
    lit += GOLD * spec3 * 0.95;

    /* Fresnel kenar parlaması */
    lit += mix(SILK_TINT, GOLD, 0.35) * fres * 0.55;

    /* SSS */
    lit += mix(SILK_TINT, GOLD_HOT, 0.30) * sss * 0.55;

    /* İç ışıltı (caustic benzeri) — formun içinde dolaşan altın */
    float inner = fbm3(pos * 1.9 + vec3(0.0, 0.0, t * 0.05));
    float caustic = pow(smoothstep(0.58, 0.92, inner), 2.6);
    lit += GOLD_HOT * caustic * 0.30 * (0.4 + 0.6 * diff1);

    /* Yüzey rengi = malzeme + ışık */
    vec3 surf = silkBase * (0.20 + 0.42 * (diff1 + diff2 * 0.6 + diff3 * 0.4)) + lit;

    /* Mesafeye göre atmosferik soluklaşma (derinlik) */
    float fog = 1.0 - exp(-travel * 0.52);
    vec3 fogColor = mix(BASE_DEEP, BRONZE * 0.55, halo * 0.5);
    surf = mix(surf, fogColor, fog * 0.62);

    col = surf;
  } else {
    /* Işık huzmeleri (god rays) — arka plandan sızan ışık */
    float rays = 0.0;
    vec3 L1 = keyLightDir(uMouse, t, aspect);
    float base = max(dot(rd, L1), 0.0);
    rays = pow(base, 22.0);
    col += GOLD * rays * 0.11;

    /* Çok ince atmosferik sis */
    float mist = fbm2(pr * 1.35 + vec2(t * 0.024, -t * 0.018), t);
    col += mix(BASE_MID, BRONZE, 0.35) * (mist - 0.5) * 0.055;
  }

  /* ── Etkileşim: mouse hızına bağlı dalga/parlama ──────────────────── */
  float speed = clamp(length(uVel) * 6.0, 0.0, 1.0);
  /* İmleç çevresinde altın parlama */
  float pointerGlow = exp(-length(pr - mp) * 2.6) * (0.35 + 0.65 * speed) * uActive;
  col += GOLD_HOT * pointerGlow * 0.10;

  /* Hız izi — akışkan ipeğin çekilme hissi */
  float streak = exp(-abs(dot(pr - mp, normalize(uVel + vec2(0.0001, 0.0)))) * 7.0)
               * speed * uActive;
  col += GOLD * streak * 0.05;

  /* ── Post: derinlik, atmosfer, sinematik kalite ────────────────────── */
  /* Altın halo (bloom benzeri, shader içi) */
  float bloomSeed = max(max(col.r, col.g), col.b);
  col += GOLD * smoothstep(0.55, 1.15, bloomSeed) * 0.055;

  /* Sinematik vignette */
  vec2 v = p / vec2(aspect * 0.66, 0.94);
  float vig = smoothstep(1.62, 0.22, length(v));
  col *= 0.42 + 0.58 * vig;

  /* Sıcak renk derecelendirme (lift-gamma-gain hissi) */
  col = pow(max(col, 0.0), vec3(0.96, 1.00, 1.06));

  /* Kromatik aberasyon — kenarlarda çok hafif */
  float ab = smoothstep(0.80, 1.05, length(v));
  if (ab > 0.0) {
    vec2 off = normalize(p + 1e-5) * ab * 0.0045;
    float r = hash21(frag + off) * 0.018 - 0.009;
    float b = hash21(frag - off) * 0.018 - 0.009;
    col.r += r;
    col.b += b;
  }

  /* Film grain */
  float grain = hash21(frag + fract(t) * 311.7) - 0.5;
  col += grain * 0.0085;

  gl_FragColor = vec4(col, 1.0);
}
`;
