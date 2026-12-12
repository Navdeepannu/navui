"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type Ref,
} from "react";
import * as THREE from "three";

export type ParticleImageMode = "auto" | "logo" | "photo";
export type ParticleImageColor = "brand" | "original";
export type ParticleImageStatus =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "ready"; mode: "logo" | "photo" }
  | { state: "error"; message: string };

export type ParticleOrbHandle = {
  exportPng: (size?: number) => Promise<Blob>;
};

export type ParticleOrbProps = {
  /** Optional imperative interface for capturing the current frame. */
  exportRef?: Ref<ParticleOrbHandle>;
  color?: string;
  highlightColor?: string;
  /** Additive for luminous particles; normal for dark ink on light backgrounds. */
  blendMode?: "additive" | "normal";
  /** Main-sphere particle budget (desktop); mobile is capped for performance. */
  particleCount?: number;
  /** Surface position jitter: 0 = regular sphere, 1 = loose dust. */
  surfaceScatter?: number;
  /** Point diameter multiplier for the sphere, halo and interior image. */
  particleSize?: number;
  /** Edge softness of each point sprite: 0 = crisp, 1 = very soft. */
  particleSoftness?: number;
  /** Interior point count override; by default images use adaptive density. */
  imageParticleCount?: number;
  /** Interior point diameter multiplier, independent of the outer sphere. */
  imageParticleSize?: number;
  /** Interior brightness multiplier, independent of the outer sphere. */
  imageBrightness?: number;
  /** Scattering around the image silhouette: 0 = exact, 1 = loose cloud. */
  logoScatter?: number;
  /** Atmospheric particle density multiplier. */
  haloDensity?: number;
  /** An SVG/image URL, blob URL, or image in the public directory. */
  imageSrc?: string;
  /** Backwards-compatible alias for imageSrc. */
  logoSrc?: string;
  /** Auto detects simple silhouettes; photo mode preserves image detail. */
  imageMode?: ParticleImageMode;
  imageColor?: ParticleImageColor;
  onImageStatus?: (status: ParticleImageStatus) => void;
  /** Longest dimension of the logo's face, in scene units. */
  logoSize?: number;
  /** Length of the logo's extrusion through the orb. */
  logoDepth?: number;
  /** Atmospheric outer radius as a multiple of the main sphere radius. */
  haloRadius?: number;
  /** Size of the outward splash (spread and distance). */
  burstSize?: number;
  /** 0 disables ejection, 1 is full density and brightness. */
  burstStrength?: number;
  /** Automatically rotate again several seconds after interaction. */
  autoRotate?: boolean;
  /** Idle rotation in radians per second. Set to 0 to stop idle spin. */
  rotationSpeed?: number;
  /** Seconds to rotate the loaded image from an oblique angle to face-on. */
  introDuration?: number;
  /** "pan-y" preserves vertical page scrolling; "none" enables full touch drag. */
  touchAction?: "pan-y" | "none";
  /** Set false for a purely decorative, non-interactive background. */
  interactive?: boolean;
  height?: CSSProperties["height"];
  className?: string;
};

const RADIUS = 2;
const VIEW_RADIUS = 2.85;
const CAMERA_DISTANCE = 9;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const IMPACT_COUNT = 3;
const IMPACT_LIFETIME = 4.5;
const INACTIVE_AGE = 1000;

// The recent FortMind Pixel Fort mark: eleven cells on a 6 × 4 grid.
// Coordinates are normalized from the original 90.8 × 91 unit rectangles.
const PIXEL_FORT_CELLS = [
  [1, 0],
  [4, 0],
  [0, 0],
  [5, 0],
  [0, 1],
  [5, 1],
  [1, 2],
  [4, 2],
  [2, 3],
  [0, 3],
  [5, 3],
] as const;

function randomGenerator(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

type ParticleSample = (
  index: number,
  random: () => number,
) => [number, number, number];

function makeGeometry(count: number, sample: ParticleSample, seed: number) {
  const random = randomGenerator(seed);
  const positions = new Float32Array(count * 3);
  const variation = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const [x, y, z] = sample(i, random);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    variation[i] = random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aVariation", new THREE.BufferAttribute(variation, 1));
  // Defaults for the non-image layers; uploaded geometry overrides this attribute.
  geometry.setAttribute(
    "aImageData",
    new THREE.BufferAttribute(new Float32Array(count * 4), 4),
  );
  geometry.computeBoundingSphere();
  return geometry;
}

// Layer 0: a Fibonacci surface with stable tangential and radial jitter.
// Preserve enough of the even distribution to read as a sphere, but break
// the precise spacing and let a few grains float away from the surface.
function makeSurface(count: number, scatter = 0.46) {
  const spacing = Math.sqrt((4 * Math.PI) / count) * RADIUS;
  return makeGeometry(
    count,
    (i, random) => {
      const y = 1 - (2 * (i + 0.5)) / count;
      const horizontal = Math.sqrt(1 - y * y);
      const theta = GOLDEN_ANGLE * i;
      const cos = Math.cos(theta),
        sin = Math.sin(theta);
      const loose = random() < 0.12;
      const r =
        RADIUS + (random() - 0.5) * (0.022 + scatter * (loose ? 0.32 : 0.14));
      const tangent = (random() - 0.5) * spacing * scatter * 1.7;
      const bitangent = (random() - 0.5) * spacing * scatter * 1.7;

      return [
        cos * horizontal * r - sin * tangent - cos * y * bitangent,
        y * r + horizontal * bitangent,
        sin * horizontal * r + cos * tangent - sin * y * bitangent,
      ];
    },
    12,
  );
}

function randomSpherePoint(
  radius: number,
  random: () => number,
): [number, number, number] {
  const y = random() * 2 - 1;
  const theta = random() * Math.PI * 2;
  const horizontal = Math.sqrt(1 - y * y);
  return [
    Math.cos(theta) * horizontal * radius,
    y * radius,
    Math.sin(theta) * horizontal * radius,
  ];
}

// Layer 1: a separate, thick dark shell, not just the surface's back face.
function makeShellVolume(count: number) {
  return makeGeometry(
    count,
    (_, random) => {
      const radius = RADIUS - 0.3 + Math.pow(random(), 0.72) * 0.34;
      return randomSpherePoint(radius, random);
    },
    31,
  );
}

// Layer 2: a sparse outer atmospheric sphere with a distinct radius,
// plus a thinner dust population floating between the two surfaces.
function makeHalo(count: number, outerRadius: number) {
  const boundaryCount = Math.floor(count * 0.66);
  const innerRadius = RADIUS + 0.045;
  const thickness = Math.min(0.075, (outerRadius - innerRadius) * 0.3);

  return makeGeometry(
    count,
    (i, random) => {
      const radius =
        i < boundaryCount
          ? outerRadius - random() * thickness
          : innerRadius +
            Math.pow(random(), 1.15) * (outerRadius - innerRadius);
      return randomSpherePoint(radius, random);
    },
    52,
  );
}

// Continuous depth sampling (no stacked slices). A small triangular
// falloff at each end avoids hard rectangular bands in profile.
function sampleDepth(random: () => number, depth: number) {
  return (0.84 * random() + 0.16 * random() - 0.5) * depth;
}

// Scatter around the actual source silhouette, not the canvas image.
// Scale by its SHORT dimension so narrow wordmarks do not lose their letters.
function markSpread(shortDimension: number, scatter: number, photo = false) {
  return Math.min(0.22, shortDimension * 0.12) * scatter * (photo ? 0.28 : 1);
}

function scatterMarkPoint(
  x: number,
  y: number,
  depth: number,
  spread: number,
  random: () => number,
): [number, number, number] {
  // Most particles stay close to the sampled pixel; a small population has
  // a soft Gaussian-like tail. The same offset is stable as the logo spins.
  if (spread > 0) {
    const loose = random() < 0.18;
    const angle = random() * Math.PI * 2;
    const radius =
      Math.min(2.35, Math.sqrt(-2 * Math.log(Math.max(1e-6, random())))) *
      spread *
      (loose ? 1.35 : 0.3);
    x += Math.cos(angle) * radius;
    y += Math.sin(angle) * radius;
  }

  // Keep the entire cloud within the inner sphere, even at high scatter.
  const limit = RADIUS - 0.12;
  const xy = Math.hypot(x, y);
  if (xy > limit - 0.015) {
    const fit = (limit - 0.015) / xy;
    x *= fit;
    y *= fit;
  }
  const maxHalfDepth = Math.sqrt(Math.max(0, limit * limit - x * x - y * y));
  return [x, y, sampleDepth(random, Math.min(depth, 2 * maxHalfDepth))];
}

// Layer 3: a volumetric, softly scattered pixel-grid silhouette.
function makePixelFort(
  count: number,
  size: number,
  depth: number,
  scatter = 0.58,
) {
  const cellWidth = 90.8;
  const cellHeight = 91;
  const width = 6 * cellWidth;
  const height = 4 * cellHeight;
  const scale = size / Math.max(width, height);
  const spread = markSpread(Math.min(width, height) * scale, scatter);

  return makeGeometry(
    count,
    (_, random) => {
      const [column, row] =
        PIXEL_FORT_CELLS[Math.floor(random() * PIXEL_FORT_CELLS.length)];
      return scatterMarkPoint(
        ((column + random()) * cellWidth - width / 2) * scale,
        (height / 2 - (row + random()) * cellHeight) * scale,
        depth,
        spread,
        random,
      );
    },
    74,
  );
}

// Pixel processing is kept independent of WebGL so it can be tested separately.
type PixelSample = {
  index: number;
  tone: number;
  weight: number;
};

function luminance(r: number, g: number, b: number) {
  return (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
}

function srgbToLinear(value: number) {
  const x = value / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function percentile(histogram: Uint32Array, sampleCount: number, p: number) {
  const target = Math.max(1, Math.ceil(sampleCount * p));
  let total = 0;
  for (let i = 0; i < histogram.length; i++) {
    total += histogram[i];
    if (total >= target) return i / 255;
  }
  return 1;
}

type AnalyzedPixels = {
  mode: "logo" | "photo";
  samples: PixelSample[];
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

function analyzeImagePixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  requestedMode: ParticleImageMode,
): AnalyzedPixels {
  const totalPixels = width * height;
  const palette = new Set<number>();
  const histogram = new Uint32Array(256);
  let visible = 0;
  let transparent = 0;

  for (let i = 0; i < totalPixels; i++) {
    const offset = i * 4;
    if (data[offset + 3] < 32) {
      transparent++;
      continue;
    }
    visible++;
    const r = data[offset],
      g = data[offset + 1],
      b = data[offset + 2];
    histogram[Math.round(luminance(r, g, b) * 255)]++;
    // Quantized colors distinguish simple flat marks from detailed portraits.
    if (palette.size <= 48)
      palette.add((r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3));
  }

  if (!visible)
    throw new Error(
      "The image is empty. Choose an image with visible content.",
    );

  const hasTransparency = transparent / totalPixels > 0.025;
  const mode =
    requestedMode === "auto"
      ? (hasTransparency && palette.size <= 24) ||
        (!hasTransparency && palette.size <= 5)
        ? "logo"
        : "photo"
      : requestedMode;

  // For an opaque logo, infer the background from the four corners.
  // A transparent SVG/PNG uses its alpha channel instead, regardless of fill color.
  const corners = [0, width - 1, (height - 1) * width, totalPixels - 1];
  const background = [0, 0, 0];
  for (const corner of corners) {
    for (let channel = 0; channel < 3; channel++) {
      background[channel] += data[corner * 4 + channel] / 4;
    }
  }

  const low = percentile(histogram, visible, 0.04);
  const high = percentile(histogram, visible, 0.96);
  const range = Math.max(0.2, high - low);
  const samples: PixelSample[] = [];
  let minX = width,
    minY = height,
    maxX = -1,
    maxY = -1;

  for (let i = 0; i < totalPixels; i++) {
    const offset = i * 4;
    const r = data[offset],
      g = data[offset + 1],
      b = data[offset + 2];
    const alpha = data[offset + 3] / 255;
    if (alpha < 0.125) continue;

    let tone = 1;
    let weight = alpha;

    if (mode === "logo" && !hasTransparency) {
      const difference =
        Math.max(
          Math.abs(r - background[0]),
          Math.abs(g - background[1]),
          Math.abs(b - background[2]),
        ) / 255;
      // A completely filled vector (e.g. a square) has no background to remove.
      if (palette.size > 1) {
        if (difference < 0.1) continue;
        weight *= Math.min(1, difference * 2.5);
      }
    } else if (mode === "photo") {
      // Keep some dark particles so eyes, hair and shadows retain structure.
      const raw = luminance(r, g, b);
      // Uniform-color images should remain visible, not collapse to black.
      tone =
        high - low < 0.03 ? raw : Math.max(0, Math.min(1, (raw - low) / range));
      weight *= 0.16 + 0.84 * Math.pow(tone, 0.72);
      tone *= alpha;
    }

    samples.push({ index: i, tone, weight });
    const x = i % width;
    const y = Math.floor(i / width);
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  if (!samples.length) {
    // A uniform opaque image has no extractable silhouette; use photo mode in auto.
    if (requestedMode === "auto")
      return analyzeImagePixels(data, width, height, "photo");
    throw new Error(
      "No logo silhouette found. Try Photo mode or use a transparent SVG.",
    );
  }

  return { mode, samples, minX, minY, maxX, maxY };
}

function makeImageMark(
  image: HTMLImageElement,
  logoCount: number,
  photoCount: number,
  markSize: number,
  depth: number,
  requestedMode: ParticleImageMode,
  scatter = 0.58,
  adaptiveLogoDensity = true,
) {
  const maxSize = 384;
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("This image has no readable dimensions.");
  }

  const scale = maxSize / Math.max(image.naturalWidth, image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Unable to read the image in this browser.");
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  const result = analyzeImagePixels(data, width, height, requestedMode);
  const { mode, samples, minX, minY, maxX, maxY } = result;
  const faceWidth = maxX - minX + 1;
  const faceHeight = maxY - minY + 1;
  const longest = Math.max(faceWidth, faceHeight);
  // A narrow wordmark has much less filled area than a square logo.
  // Adaptive density prevents tiny strokes becoming solid bright bars.
  const coverage = samples.length / (longest * longest);
  const densityScale = adaptiveLogoDensity
    ? Math.min(1, Math.max(0.48, Math.sqrt(coverage / 0.22)))
    : 1;
  const count =
    mode === "photo"
      ? photoCount
      : Math.max(1, Math.round(logoCount * densityScale));

  const centerX = (minX + maxX + 1) / 2;
  const centerY = (minY + maxY + 1) / 2;
  const fit = markSize / longest;
  const spread = markSpread(
    Math.min(faceWidth, faceHeight) * fit,
    scatter,
    mode === "photo",
  );

  // Cumulative weights + binary search sample more highlights, fewer shadows.
  const cumulative = new Float32Array(samples.length);
  let weight = 0;
  for (let i = 0; i < samples.length; i++) {
    weight += samples[i].weight;
    cumulative[i] = weight;
  }

  const imageData = new Float32Array(count * 4);
  const geometry = makeGeometry(
    count,
    (i, random) => {
      const target = random() * weight;
      let lo = 0,
        hi = cumulative.length - 1;
      while (lo < hi) {
        const middle = (lo + hi) >>> 1;
        if (cumulative[middle] < target) lo = middle + 1;
        else hi = middle;
      }
      const sample = samples[lo];
      const offset = sample.index * 4;
      imageData[i * 4] = srgbToLinear(data[offset]);
      imageData[i * 4 + 1] = srgbToLinear(data[offset + 1]);
      imageData[i * 4 + 2] = srgbToLinear(data[offset + 2]);
      imageData[i * 4 + 3] = sample.tone;

      const x = ((sample.index % width) + random() - centerX) * fit;
      const y = (centerY - Math.floor(sample.index / width) - random()) * fit;

      return scatterMarkPoint(x, y, depth, spread, random);
    },
    93,
  );

  geometry.setAttribute("aImageData", new THREE.BufferAttribute(imageData, 4));
  return { geometry, mode };
}

type ParticleAppearance = {
  color: string;
  highlightColor: string;
  blendMode: "additive" | "normal";
};

function resolveBlending(mode: ParticleAppearance["blendMode"]) {
  return mode === "normal" ? THREE.NormalBlending : THREE.AdditiveBlending;
}

type ImageRuntime = ParticleOrbHandle & {
  setAppearance: (appearance: ParticleAppearance) => void;
  load: (
    source: string | undefined,
    mode: ParticleImageMode,
    imageColor: ParticleImageColor,
  ) => () => void;
};

const vertexShader = /* glsl */ `
  attribute float aVariation;
  attribute vec4 aImageData;

  uniform float uTime;
  uniform float uDpr;
  uniform float uLayer;
  uniform float uHaloRadius;
  uniform float uImageKind;
  uniform float uOriginalColors;
  uniform float uParticleSize;
  uniform float uImageParticleSize;
  uniform float uImageBrightness;
  uniform float uLogoScatter;
  uniform float uBurstStrength;
  uniform vec3 uColor;
  uniform vec3 uHighlight;

  uniform vec3 uImpactDirs[3];
  uniform float uImpactAges[3];
  uniform vec3 uPressDir;
  uniform float uPressAmount;

  varying vec3 vColor;
  varying float vOpacity;

  float gaussian(float x, float width) {
    return exp(-(x * x) / (width * width));
  }

  float angularDistance(vec3 a, vec3 b) {
    return acos(clamp(dot(a, b), -1.0, 1.0));
  }

  void main() {
    vec3 p = position;
    float seed = aVariation;
    vec3 radial = normalize(p + vec3(0.0001));
    float shell = 1.0 - step(1.5, uLayer);
    float halo = step(1.5, uLayer) * (1.0 - step(2.5, uLayer));
    float logo = step(2.5, uLayer);

    float radius = length(position);
    float edge = smoothstep(uHaloRadius - 0.12, uHaloRadius - 0.025, radius);
    float wave = sin(p.x * 3.2 + p.y * 2.7 + uTime * 0.7);
    float drift = cos(p.z * 3.4 - uTime * 0.66 + seed * 6.28);

    // Keep the silhouette coherent; only a subset of atmospheric particles
    // drifts across the boundary. These are distinct from one-way ejecta.
    p += radial * wave * drift * shell * 0.026;
    if (halo > 0.5) {
      float phase = seed * 62.83185 + dot(position, vec3(2.3, 1.6, 0.8));
      float frequency = 0.55 + fract(seed * 31.7) * 0.75;
      float floater = smoothstep(0.60, 0.90, seed);
      float breath = sin(uTime * frequency + phase);
      float excursion = (0.040 + floater * 0.21) * breath;
      vec3 tangent = cross(radial, vec3(0.0, 1.0, 0.0));
      p += radial * (excursion + 0.035 * wave * drift);
      p += tangent * sin(uTime * frequency * 0.7 + phase) * (0.025 + floater * 0.075);
    }
    // Slight independent flow inside the cloud; source pixels never jump.
    if (logo > 0.5) {
      float amount = uLogoScatter * (uImageKind > 1.5 ? 0.008 : 0.018);
      p += vec3(
        sin(uTime * 0.75 + seed * 45.0 + position.z),
        cos(uTime * 0.58 + seed * 61.0 + position.x),
        sin(uTime * 0.67 + seed * 37.0 + position.y)
      ) * amount;
    }

    float displacement = 0.0;
    float rippleGlow = 0.0;
    float burstGlow = 0.0;

    // Both spherical surfaces deform together; the dark volume follows
    // the main surface. The interior image is excluded from the wave.
    float shellResponse = uLayer < 0.5 ? 0.95 : 0.72;
    float pulseWeight = mix(shellResponse, 0.18 + 0.82 * edge, halo);
    if (uPressAmount > 0.001 && logo < 0.5) {
      float pressAngle = angularDistance(radial, uPressDir);
      displacement -= gaussian(pressAngle, 0.36) * uPressAmount
        * pulseWeight * 0.15;
    }

    // Both shells share the same angular impact origin. The halo leads
    // by 75 ms, then the stronger inner surface carries the same wave.
    // No deformation or pulse is applied to the logo/photo particles.
    if (logo < 0.5) {
      for (int i = 0; i < 3; i++) {
        float age = uImpactAges[i] - shell * 0.075;
        if (age < 0.0 || age > 4.5) continue;

        vec3 impactDir = uImpactDirs[i];
        float arc = angularDistance(radial, impactDir);
        float attack = 1.0 - exp(-age * 24.0);
        float decay = exp(-age * 1.15);
        float travel = age * 1.85;
        float offset = arc - travel;
        float width = 0.20 + age * 0.08;

        float crest = gaussian(offset, width);
        float second = gaussian(offset + 0.40, width * 1.2);
        float shockwave = sin(offset * 14.0 + 1.25) * crest
          + 0.35 * sin((offset + 0.40) * 12.0) * second;

        displacement += pulseWeight * attack * decay * shockwave * 0.38;

        // The initial compression becomes an outward wave on both shells.
        displacement -= pulseWeight * gaussian(arc, 0.24)
          * attack * exp(-age * 5.5) * 0.15;
        rippleGlow += pulseWeight * attack * decay * (crest + 0.35 * second);

        // The atmosphere briefly lights up at the point of impact.
        // Escaping particles are handled by a separate world-space emitter.
        float cone = gaussian(arc, 0.43 + seed * 0.17);
        burstGlow += halo * cone * attack * exp(-age * 2.4)
          * uBurstStrength * 0.35;
      }
    }

    p += radial * clamp(displacement, -0.42, 0.48);

    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vec3 normalView = normalize(normalMatrix * radial);

    // Orthographic projection keeps both logo faces geometrically crisp.
    // Surface normals and depth attenuation still give the scene volume.
    vec3 viewDirection = vec3(0.0, 0.0, 1.0);
    vec3 lightDirection = normalize(vec3(-0.72, 0.74, 0.42));

    float facing = dot(normalView, viewDirection);
    float diffuse = max(dot(normalView, lightDirection), 0.0);
    float front = smoothstep(-0.40, 0.40, facing);
    float rim = pow(max(0.0, 1.0 - abs(facing)), 2.7);
    float flicker = 0.85 + 0.15 * sin(uTime * 1.5 + seed * 34.0);
    // Fewer points, more natural variation: mostly fine grains, occasional
    // brighter/larger flecks. Size and opacity vary independently of depth.
    float glint = pow(seed, 5.0);
    float size = 0.54 + seed * 0.85 + glint * 0.52;

    // Camera-space lighting is fixed while the particle geometry rotates.
    // No lamp mesh, bloom, background gradient, or visible light cone:
    // only the individual particles receive the diagonal illumination.
    float lightRadius = mix(2.0, uHaloRadius, halo);
    vec2 lightPosition = viewPosition.xy / lightRadius;
    float key = smoothstep(-0.95, 0.95,
      -lightPosition.x * 0.82 + lightPosition.y * 0.57);
    float lighting = mix(0.13, 1.80, pow(key, 1.25));

    if (uLayer < 0.5) {
      // Fine bright surface / specular rim.
      float hot = clamp(rim * (0.12 + key * 0.90)
        + diffuse * key * 0.18, 0.0, 1.0);
      vColor = mix(uColor, uHighlight, clamp(hot + glint * key * 0.40, 0.0, 1.0));
      vOpacity = (0.070 + diffuse * 0.20 + rim * (0.24 + diffuse * 0.43))
        * (0.72 + glint * 0.65) * mix(0.50, 1.0, front) * flicker;
      size += rim * (0.32 + key * 0.20);
    } else if (uLayer < 1.5) {
      // Thick, darker subsurface layer. Keeps the center readable.
      vColor = mix(uColor * 0.50, uColor, rim * 0.50 + diffuse * 0.25);
      vOpacity = (0.035 + diffuse * 0.075 + rim * 0.095)
        * mix(0.6, 1.0, front) * flicker;
      size *= 0.82;
    } else if (uLayer < 2.5) {
      // Thin atmospheric boundary. Rim lighting makes the larger radius
      // readable without turning it into a second bright solid sphere.
      float sparkle = pow(seed, 5.0);
      float haloRim = pow(max(0.0, 1.0 - abs(facing)), 2.2) * edge;
      vColor = mix(uColor, uHighlight, 0.035 + sparkle * 0.20 + haloRim * key * 0.18);
      vOpacity = (0.032 + seed * 0.080 + sparkle * 0.25 + haloRim * 0.34)
        * (0.65 + diffuse * 0.35) * flicker;
      size *= 0.83 + haloRim * 0.21;
    } else {
      // A real volume: front/back share a silhouette, side views show depth.
      float nearDepth = smoothstep(-1.5, 1.5, viewPosition.z + 9.0);
      vColor = mix(uColor, uHighlight, clamp(0.06 + key * 0.82 + glint * key * 0.18, 0.0, 1.0));
      vOpacity = (0.14 + seed * 0.40 + glint * 0.45) * (0.62 + nearDepth * 0.38) * flicker;
      size *= 0.95 + glint * 0.25;

      if (uImageKind > 1.5) {
        float tone = clamp(aImageData.a, 0.0, 1.0);
        vColor = mix(uColor, uHighlight, pow(tone, 1.65) * (0.18 + key * 0.68));
        // Brightness and point density work together to reveal portrait detail.
        vOpacity = (0.035 + 0.69 * pow(tone, 0.9))
          * (0.76 + nearDepth * 0.24) * flicker;
        size *= 0.86 + 0.13 * tone;
      }

      if (uImageKind > 0.5 && uOriginalColors > 0.5) {
        // A tiny ambient floor keeps very dark source colors from disappearing.
        vec3 imageColor = mix(aImageData.rgb, vec3(0.025), 0.08);
        vColor = imageColor;
      }
    }

    // Preserve picture legibility, especially when using original colors.
    // All layers share a light direction, but the logo has a softer shadow.
    vOpacity *= logo > 0.5 ? mix(0.66, 1.28, key)
      : (halo > 0.5 ? mix(0.18, 1.48, key) : lighting);

    if (shell > 0.5) {
      // A restrained highlight makes the moving inner crest readable
      // without flattening the existing directional lighting.
      float pulse = min(rippleGlow, 1.0);
      float intensity = pulse * (0.40 + 0.60 * key);
      vOpacity += min(intensity * 0.25, 0.30);
      vColor = mix(vColor, uHighlight, min(intensity * 0.36, 0.42));
      size *= 1.0 + min(pulse * 0.14, 0.18);
    }

    if (halo > 0.5) {
      // A localized glow carries the wave around the sparse outer boundary.
      // A small floor makes an impact visible even on the shadowed side.
      float pulse = min(rippleGlow, 1.4);
      vOpacity += min(pulse * 0.72 * (0.48 + 0.52 * key) + burstGlow * 0.40, 0.70);
      vColor = mix(vColor, uHighlight, min(pulse * 0.55 + burstGlow * 0.35, 0.80));
      size *= 1.0 + min(pulse * 0.43 + burstGlow * 0.22, 0.55);
    }

    if (logo > 0.5) {
      vOpacity *= uImageBrightness;
      size *= uImageParticleSize;
    }
    size *= uParticleSize;

    // Subtle optical depth scaling without perspective distortion.
    float depthScale = 9.0 / max(5.0, -viewPosition.z);
    gl_PointSize = clamp(size * mix(1.0, depthScale, 0.60), 0.55, 3.2) * uDpr;
    vOpacity = clamp(vOpacity, 0.0, 1.0);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uParticleSoftness;
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5));
    float core = mix(0.28, 0.015, uParticleSoftness);
    float coverage = 1.0 - smoothstep(core, 0.5, distanceToCenter);

    if (coverage < 0.015) discard;

    gl_FragColor = vec4(vColor, coverage * vOpacity);
    #include <colorspace_fragment>
  }
`;

function createSharedUniforms(
  color: string,
  highlightColor: string,
  burstStrength: number,
  haloOuterRadius = RADIUS * 1.32,
  particleSize = 1,
  particleSoftness = 0.54,
  imageParticleSize = 1,
  imageBrightness = 1.15,
  logoScatter = 0.58,
) {
  return {
    uTime: { value: 0 },
    uDpr: { value: 1 },
    uColor: { value: new THREE.Color(color) },
    uHighlight: { value: new THREE.Color(highlightColor) },
    uBurstStrength: { value: burstStrength },
    uHaloRadius: { value: haloOuterRadius },
    uParticleSize: { value: particleSize },
    uParticleSoftness: { value: particleSoftness },
    uImageParticleSize: { value: imageParticleSize },
    uImageBrightness: { value: imageBrightness },
    uLogoScatter: { value: logoScatter },
    uImpactDirs: {
      value: Array.from(
        { length: IMPACT_COUNT },
        () => new THREE.Vector3(0, 0, 1),
      ),
    },
    uImpactAges: { value: Array<number>(IMPACT_COUNT).fill(INACTIVE_AGE) },
    uPressDir: { value: new THREE.Vector3(0, 0, 1) },
    uPressAmount: { value: 0 },
  };
}

function makeMaterial(
  layer: number,
  uniforms: ReturnType<typeof createSharedUniforms>,
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uLayer: { value: layer },
      uImageKind: { value: 0 },
      uOriginalColors: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

// One-way ballistic particles. Unlike the persistent halo, these particles
// have a birth time, an outward velocity and a finite lifetime.
const burstVertexShader = /* glsl */ `
  attribute vec3 aVelocity;
  attribute vec3 aBurstData; // birth time, lifetime, random seed

  uniform float uTime;
  uniform float uDpr;
  uniform float uBurstStrength;
  uniform vec3 uColor;
  uniform vec3 uHighlight;

  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float age = uTime - aBurstData.x;
    float life = aBurstData.y;
    float seed = aBurstData.z;

    if (age < 0.0 || age >= life || life <= 0.0) {
      vColor = vec3(0.0);
      vOpacity = 0.0;
      gl_PointSize = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    // Distance increases monotonically: d(age + .12*age²)/dage > 0.
    float travel = age + 0.12 * age * age;
    vec3 p = position + aVelocity * travel;
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);

    float attack = smoothstep(0.0, 0.075, age);
    float fade = 1.0 - smoothstep(life * 0.32, life, age);
    float brightness = min(1.5, uBurstStrength);
    vColor = mix(uColor, uHighlight, 0.20 + seed * 0.65);
    vOpacity = clamp((0.24 + seed * 0.61) * attack * fade * brightness, 0.0, 1.0);

    float depthScale = 9.0 / max(5.0, -viewPosition.z);
    float pointSize = (0.53 + seed * 0.72) * mix(1.0, depthScale, 0.6);
    gl_PointSize = clamp(pointSize, 0.5, 2.2) * uDpr;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

function createBurstPool(
  uniforms: ReturnType<typeof createSharedUniforms>,
  particlesPerBurst: number,
  burstSize = 0.62,
) {
  // Fixed-size GPU buffers, reused only after a burst has fully faded.
  // No per-frame buffer uploads and no accumulating particle objects.
  const slotCount = 8;
  const capacity = slotCount * particlesPerBurst;
  const positions = new Float32Array(capacity * 3);
  const velocities = new Float32Array(capacity * 3);
  const metadata = new Float32Array(capacity * 3);
  const slotEnds = Array<number>(slotCount).fill(-Infinity);

  for (let i = 0; i < capacity; i++) metadata[i * 3] = -INACTIVE_AGE;

  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3).setUsage(
    THREE.DynamicDrawUsage,
  );
  const velocityAttribute = new THREE.BufferAttribute(velocities, 3).setUsage(
    THREE.DynamicDrawUsage,
  );
  const metadataAttribute = new THREE.BufferAttribute(metadata, 3).setUsage(
    THREE.DynamicDrawUsage,
  );
  geometry.setAttribute("position", positionAttribute);
  geometry.setAttribute("aVelocity", velocityAttribute);
  geometry.setAttribute("aBurstData", metadataAttribute);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uDpr: uniforms.uDpr,
      uColor: uniforms.uColor,
      uHighlight: uniforms.uHighlight,
      uBurstStrength: uniforms.uBurstStrength,
      uParticleSoftness: uniforms.uParticleSoftness,
    },
    vertexShader: burstVertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 4;

  const random = randomGenerator(827);
  const direction = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const bitangent = new THREE.Vector3();
  const reference = new THREE.Vector3();

  function emit(worldDirection: THREE.Vector3, now: number) {
    const strength = uniforms.uBurstStrength.value;
    if (strength <= 0) return;

    const slot = slotEnds.findIndex((end) => end <= now);
    // In a rapid click storm, skip the extra plume rather than teleporting
    // visible particles back to the shell or allocating unbounded memory.
    if (slot === -1) return;

    direction.copy(worldDirection).normalize();
    reference.set(
      0,
      Math.abs(direction.y) > 0.92 ? 0 : 1,
      Math.abs(direction.y) > 0.92 ? 1 : 0,
    );
    tangent.crossVectors(direction, reference).normalize();
    bitangent.crossVectors(direction, tangent).normalize();

    const offset = slot * particlesPerBurst;
    const activeCount = Math.max(
      1,
      Math.round(particlesPerBurst * Math.min(strength, 1)),
    );
    let longestLife = 0;

    for (let i = 0; i < particlesPerBurst; i++) {
      const index = (offset + i) * 3;
      if (i >= activeCount) {
        metadata[index] = -INACTIVE_AGE;
        metadata[index + 1] = 0;
        metadata[index + 2] = 0;
        continue;
      }

      const angle = random() * Math.PI * 2;
      const spread = Math.sqrt(random()) * 0.56 * burstSize;
      radial
        .copy(direction)
        .addScaledVector(tangent, Math.cos(angle) * spread)
        .addScaledVector(bitangent, Math.sin(angle) * spread)
        .normalize();

      // Launch from the atmospheric shell rather than the main surface.
      const radius =
        uniforms.uHaloRadius.value -
        0.025 +
        Math.pow(random(), 1.7) * 0.16 * burstSize;
      const speed =
        (0.8 + random() * 2.5) * (0.75 + strength * 0.35) * burstSize;
      const life = (0.9 + random() * 0.9) * (0.82 + 0.18 * burstSize);
      longestLife = Math.max(longestLife, life);

      positions[index] = radial.x * radius;
      positions[index + 1] = radial.y * radius;
      positions[index + 2] = radial.z * radius;

      // Velocity is parallel to the starting radius: never an inward component.
      velocities[index] = radial.x * speed;
      velocities[index + 1] = radial.y * speed;
      velocities[index + 2] = radial.z * speed;

      metadata[index] = now;
      metadata[index + 1] = life;
      metadata[index + 2] = random();
    }

    slotEnds[slot] = now + longestLife;
    positionAttribute.needsUpdate = true;
    velocityAttribute.needsUpdate = true;
    metadataAttribute.needsUpdate = true;
  }

  function clear() {
    slotEnds.fill(-Infinity);
    for (let i = 0; i < capacity; i++) {
      metadata[i * 3] = -INACTIVE_AGE;
      metadata[i * 3 + 1] = 0;
    }
    metadataAttribute.needsUpdate = true;
  }

  return {
    points,
    emit,
    clear,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

function finiteClamp(
  value: number,
  min: number,
  max: number,
  fallback: number,
) {
  return Number.isFinite(value)
    ? THREE.MathUtils.clamp(value, min, max)
    : fallback;
}

export function ParticleOrb({
  exportRef,
  color = "#30D398",
  highlightColor = "#E1FFF0",
  blendMode = "additive",
  particleCount = 28_000,
  surfaceScatter = 0.46,
  particleSize = 1,
  particleSoftness = 0.54,
  imageParticleCount,
  imageParticleSize = 1,
  imageBrightness = 1.15,
  logoScatter = 0.58,
  haloDensity = 1,
  imageSrc,
  logoSrc,
  imageMode = "auto",
  imageColor = "brand",
  onImageStatus,
  logoSize = 1.85,
  logoDepth = 2.85,
  haloRadius = 1.32,
  burstSize = 0.62,
  burstStrength = 0.8,
  autoRotate = true,
  rotationSpeed = 0.32,
  introDuration = 0,
  touchAction = "pan-y",
  interactive = true,
  height = "min(75vw, 760px)",
  className,
}: ParticleOrbProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<ImageRuntime | null>(null);
  const statusRef = useRef(onImageStatus);
  const appearanceRef = useRef<ParticleAppearance>({
    color,
    highlightColor,
    blendMode,
  });
  const source = imageSrc ?? logoSrc;

  useImperativeHandle(
    exportRef,
    () => ({
      async exportPng(size = 2048) {
        const runtime = runtimeRef.current;
        if (!runtime) {
          throw new Error("Particle renderer is unavailable.");
        }
        return runtime.exportPng(size);
      },
    }),
    [],
  );

  useEffect(() => {
    statusRef.current = onImageStatus;
  }, [onImageStatus]);

  // Update shared uniforms and blending without rebuilding the scene or image.
  useEffect(() => {
    const appearance = { color, highlightColor, blendMode };
    appearanceRef.current = appearance;
    runtimeRef.current?.setAppearance(appearance);
  }, [color, highlightColor, blendMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "default",
      });
    } catch {
      host.style.backgroundImage = `radial-gradient(circle at 50% 50%, color-mix(in srgb, ${appearanceRef.current.color} 10%, transparent), transparent 50%)`;
      return () => {
        host.style.backgroundImage = "";
      };
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const haloOuterRadius = RADIUS * finiteClamp(haloRadius, 1.08, 1.6, 1.32);
    // Keep the full atmospheric boundary inside the responsive viewport.
    const viewRadius = Math.max(VIEW_RADIUS, haloOuterRadius + 0.35);
    const camera = new THREE.OrthographicCamera(
      -viewRadius,
      viewRadius,
      viewRadius,
      -viewRadius,
      0.1,
      30,
    );
    camera.position.z = CAMERA_DISTANCE;
    camera.updateMatrixWorld();
    const orb = new THREE.Group();
    scene.add(orb);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = host.clientWidth < 640;
    const budget = Math.floor(
      finiteClamp(particleCount, 1_000, 100_000, 28_000),
    );
    const count = compact ? Math.min(budget, 20_000) : budget;
    const shellCount = Math.round(count * 0.42);
    const haloCount = Math.max(
      1,
      Math.round(count * 0.24 * finiteClamp(haloDensity, 0.1, 2, 1)),
    );
    const overrideCount =
      imageParticleCount === undefined
        ? undefined
        : Math.floor(
            finiteClamp(
              imageParticleCount,
              500,
              compact ? 20_000 : 65_000,
              count * 0.26,
            ),
          );
    const markCount =
      overrideCount ?? Math.max(1_400, Math.round(count * 0.26));
    const photoCount =
      overrideCount ??
      Math.max(5_000, Math.min(65_000, Math.round(count * 0.9)));
    const markScatter = finiteClamp(logoScatter, 0, 1, 0.58);
    const sphereScatter = finiteClamp(surfaceScatter, 0, 1, 0.46);
    const size = finiteClamp(logoSize, 0.3, 2.5, 1.85);
    const depth = finiteClamp(logoDepth, 0.05, 3.2, 2.85);
    const appearance = appearanceRef.current;
    const uniforms = createSharedUniforms(
      appearance.color,
      appearance.highlightColor,
      finiteClamp(burstStrength, 0, 2, 0.8),
      haloOuterRadius,
      finiteClamp(particleSize, 0.4, 2.5, 1),
      finiteClamp(particleSoftness, 0, 1, 0.54),
      finiteClamp(imageParticleSize, 0.5, 2.5, 1),
      finiteClamp(imageBrightness, 0, 2.5, 1.15),
      markScatter,
    );

    const surface = new THREE.Points(
      makeSurface(count, sphereScatter),
      makeMaterial(0, uniforms),
    );
    const shellVolume = new THREE.Points(
      makeShellVolume(shellCount),
      makeMaterial(1, uniforms),
    );
    const halo = new THREE.Points(
      makeHalo(haloCount, haloOuterRadius),
      makeMaterial(2, uniforms),
    );
    const mark = new THREE.Points(
      makePixelFort(markCount, size, depth, markScatter),
      makeMaterial(3, uniforms),
    );

    const layers = [surface, shellVolume, halo, mark];
    // Shader displacement can exceed the original bounding spheres.
    for (let i = 0; i < layers.length; i++) {
      layers[i].frustumCulled = false;
      layers[i].renderOrder = i;
      orb.add(layers[i]);
    }

    // Escaping particles are independent of the rotating orb. Once launched,
    // later drags cannot pull them back or rotate them around the sphere.
    const burstPool = createBurstPool(
      uniforms,
      compact ? 300 : 650,
      finiteClamp(burstSize, 0.25, 1.5, 0.62),
    );
    scene.add(burstPool.points);
    const particleMaterials = [
      ...layers.map((layer) => layer.material),
      burstPool.points.material,
    ];
    for (const material of particleMaterials) {
      material.blending = resolveBlending(appearance.blendMode);
    }
    const impactWorldDirection = new THREE.Vector3();

    // One shared quaternion controls all four layers, including the logo.
    const targetRotation = new THREE.Quaternion();
    // A negative yaw turns toward the front in the same direction as idle spin.
    const introRotation = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-0.12, -Math.PI * 0.47, -0.08),
    );
    const frontRotation = new THREE.Quaternion();
    const introSeconds = finiteClamp(introDuration, 0, 10, 0);
    const interactionDelay = 3;
    const frontHold = 0.65;
    let introStartedAt: number | null = null;
    let idleDelay = interactionDelay;
    const stepRotation = new THREE.Quaternion();
    const inverseRotation = new THREE.Quaternion();
    const angularVelocity = new THREE.Vector3();
    const measuredVelocity = new THREE.Vector3();
    const axis = new THREE.Vector3();
    const worldY = new THREE.Vector3(0, 1, 0);
    const previousTrackball = new THREE.Vector3();
    const nextTrackball = new THREE.Vector3();
    const pressHit = new THREE.Vector3();
    const rayHit = new THREE.Vector3();
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    // Clicks on the visible atmosphere, including outside the main sphere,
    // are valid hits. The drag trackball still uses the main sphere radius.
    const sphere = new THREE.Sphere(new THREE.Vector3(), haloOuterRadius);
    const idleRotationSpeed = finiteClamp(rotationSpeed, 0, 2, 0.32);

    let visible = true;
    let disposed = false;
    let raf: number | null = null;
    let lastTime = 0;
    let elapsed = 0;
    let lastInteraction = 0;
    let pressTarget = 0;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastPointerTime = 0;
    let didDrag = false;
    let hasPressHit = false;
    let impactIndex = 0;
    let screenRadius = 1;
    const impactStarts = Array<number>(IMPACT_COUNT).fill(-INACTIVE_AGE);

    function draw() {
      if (!disposed) renderer.render(scene, camera);
    }

    function resize() {
      const width = Math.max(1, host!.clientWidth);
      const height = Math.max(1, host!.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.65);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      uniforms.uDpr.value = dpr;

      const aspect = width / height;
      const halfHeight = viewRadius / Math.min(aspect, 1);
      const halfWidth = halfHeight * aspect;

      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      screenRadius = (RADIUS / halfHeight) * height * 0.5;

      draw();
    }

    // Render the current scene at export resolution, then restore the live
    // renderer before encoding the independent canvas. No animation state changes.
    async function exportPng(size = 2048): Promise<Blob> {
      const resolution = Math.round(finiteClamp(size, 512, 4096, 2048));

      if (disposed || renderer.getContext().isContextLost()) {
        throw new Error("Particle renderer is unavailable.");
      }

      const snapshot = document.createElement("canvas");
      snapshot.width = resolution;
      snapshot.height = resolution;

      const context = snapshot.getContext("2d", { alpha: false });
      if (!context) {
        throw new Error("Unable to create export canvas.");
      }

      const previewSize = renderer.getSize(new THREE.Vector2());
      const previousDpr = renderer.getPixelRatio();
      const previousParticleDpr = uniforms.uDpr.value;
      const previousColor = renderer.getClearColor(new THREE.Color());
      const previousAlpha = renderer.getClearAlpha();

      // Use the same framing as a square preview, including the outer halo.
      const exportCamera = camera.clone();
      exportCamera.left = -viewRadius;
      exportCamera.right = viewRadius;
      exportCamera.top = viewRadius;
      exportCamera.bottom = -viewRadius;
      exportCamera.updateProjectionMatrix();
      exportCamera.updateMatrixWorld();

      try {
        renderer.setDrawingBufferSize(resolution, resolution, 1);

        if (
          renderer.getContext().drawingBufferWidth !== resolution ||
          renderer.getContext().drawingBufferHeight !== resolution
        ) {
          throw new Error(
            "This device cannot render at the selected resolution.",
          );
        }

        // Match particle size relative to the original view instead of
        // stretching a low-resolution screenshot.
        uniforms.uDpr.value =
          resolution / Math.max(1, Math.min(previewSize.x, previewSize.y));

        // Match the selected compositing style in the opaque export.
        renderer.setClearColor(
          appearanceRef.current.blendMode === "normal" ? "#fafafa" : "#080A0A",
          1,
        );
        renderer.render(scene, exportCamera);

        // Copy synchronously while the WebGL drawing buffer is still valid.
        context.drawImage(renderer.domElement, 0, 0);
      } finally {
        // Restore directly to avoid briefly allocating a second oversized buffer.
        renderer.setClearColor(previousColor, previousAlpha);
        renderer.setDrawingBufferSize(
          previewSize.x,
          previewSize.y,
          previousDpr,
        );
        uniforms.uDpr.value = previousParticleDpr;
        draw();
      }

      return new Promise<Blob>((resolve, reject) => {
        snapshot.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Unable to export image."));
          }
        }, "image/png");
      });
    }

    function shouldAnimate() {
      return !disposed && visible && !document.hidden && !motion.matches;
    }

    function stop() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      lastTime = 0;
    }

    function resetEffects() {
      impactStarts.fill(-INACTIVE_AGE);
      uniforms.uImpactAges.value.fill(INACTIVE_AGE);
      uniforms.uPressAmount.value = 0;
      burstPool.clear();
      pressTarget = 0;
      angularVelocity.set(0, 0, 0);
    }

    function frame(now: number) {
      raf = null;
      if (!shouldAnimate()) return;

      const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      elapsed += delta;
      uniforms.uTime.value = elapsed;

      if (introStartedAt !== null) {
        const progress = THREE.MathUtils.clamp(
          (elapsed - introStartedAt) / introSeconds,
          0,
          1,
        );
        // Smooth acceleration/deceleration with an exact face-on endpoint.
        const eased = progress * progress * (3 - 2 * progress);
        targetRotation.slerpQuaternions(introRotation, frontRotation, eased);
        orb.quaternion.copy(targetRotation);

        if (progress >= 1) {
          introStartedAt = null;
          targetRotation.identity();
          orb.quaternion.identity();
          lastInteraction = elapsed;
          idleDelay = frontHold;
        }
      } else if (pointerId === null) {
        // Throw inertia: continue rotating around the release axis, then decay.
        const speed = angularVelocity.length();

        if (speed > 0.005 && delta > 0) {
          axis.copy(angularVelocity).normalize();
          stepRotation.setFromAxisAngle(axis, speed * delta);
          targetRotation.premultiply(stepRotation).normalize();
          angularVelocity.multiplyScalar(Math.exp(-delta * 3.6));
        } else {
          angularVelocity.set(0, 0, 0);
          const idleAge = elapsed - lastInteraction - idleDelay;
          if (autoRotate && idleAge > 0) {
            const ramp = Math.min(idleAge / 1.2, 1);
            const acceleration =
              introSeconds > 0 ? ramp * ramp * (3 - 2 * ramp) : 1;
            stepRotation.setFromAxisAngle(
              worldY,
              delta * idleRotationSpeed * acceleration,
            );
            targetRotation.premultiply(stepRotation).normalize();
          }
        }
      }

      // Smooth quaternion interpolation avoids gimbal lock and snap-back.
      orb.quaternion.slerp(targetRotation, 1 - Math.exp(-delta * 19));

      const pressDamping = pressTarget > uniforms.uPressAmount.value ? 22 : 12;
      uniforms.uPressAmount.value +=
        (pressTarget - uniforms.uPressAmount.value) *
        (1 - Math.exp(-delta * pressDamping));

      for (let i = 0; i < IMPACT_COUNT; i++) {
        const age = elapsed - impactStarts[i];
        uniforms.uImpactAges.value[i] =
          age <= IMPACT_LIFETIME ? age : INACTIVE_AGE;
      }

      draw();
      raf = requestAnimationFrame(frame);
    }

    function syncAnimation() {
      if (shouldAnimate()) {
        if (raf === null) raf = requestAnimationFrame(frame);
      } else {
        stop();
        if (motion.matches) {
          resetEffects();
          if (introStartedAt !== null) {
            introStartedAt = null;
            targetRotation.identity();
          }
          orb.quaternion.copy(targetRotation);
        }
        if (visible && !document.hidden && !disposed) draw();
      }
    }

    function triggerImpact(direction: THREE.Vector3) {
      if (motion.matches) return;
      uniforms.uImpactDirs.value[impactIndex].copy(direction);
      uniforms.uImpactAges.value[impactIndex] = 0;
      impactStarts[impactIndex] = elapsed;
      impactIndex = (impactIndex + 1) % IMPACT_COUNT;
      impactWorldDirection
        .copy(direction)
        .applyQuaternion(orb.quaternion)
        .normalize();
      burstPool.emit(impactWorldDirection, elapsed);
    }

    // Raycast in camera space, then transform the contact point into orb space.
    // A ripple stays attached to the exact point hit even while the orb rotates.
    function hitAt(clientX: number, clientY: number, result: THREE.Vector3) {
      const rect = host!.getBoundingClientRect();

      ndc.set(
        ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1),
      );
      raycaster.setFromCamera(ndc, camera);

      if (!raycaster.ray.intersectSphere(sphere, rayHit)) return false;
      inverseRotation.copy(orb.quaternion).invert();
      result.copy(rayHit).applyQuaternion(inverseRotation).normalize();
      return true;
    }

    // Virtual trackball: a drag in any direction rotates all three axes.
    function trackball(
      clientX: number,
      clientY: number,
      result: THREE.Vector3,
    ) {
      const rect = host!.getBoundingClientRect();
      const x =
        (clientX - rect.left - rect.width / 2) / Math.max(1, screenRadius);
      const y =
        -(clientY - rect.top - rect.height / 2) / Math.max(1, screenRadius);
      const squared = x * x + y * y;
      const z =
        squared <= 0.5 ? Math.sqrt(1 - squared) : 0.5 / Math.sqrt(squared);
      return result.set(x, y, z).normalize();
    }

    function onPointerDown(event: PointerEvent) {
      if (!event.isPrimary || pointerId !== null) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      introStartedAt = null;
      idleDelay = interactionDelay;
      pointerId = event.pointerId;
      host!.setPointerCapture(event.pointerId);
      host!.style.cursor = "grabbing";
      startX = event.clientX;
      startY = event.clientY;
      lastPointerTime = event.timeStamp;
      lastInteraction = elapsed;
      didDrag = false;
      angularVelocity.set(0, 0, 0);
      targetRotation.copy(orb.quaternion);
      trackball(event.clientX, event.clientY, previousTrackball);

      hasPressHit = hitAt(event.clientX, event.clientY, pressHit);
      if (hasPressHit && !motion.matches) {
        uniforms.uPressDir.value.copy(pressHit);
        pressTarget = 1;
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;

      if (!didDrag) {
        const distance = Math.hypot(
          event.clientX - startX,
          event.clientY - startY,
        );
        if (distance < 5) return;
        didDrag = true;
        pressTarget = 0;
      }

      trackball(event.clientX, event.clientY, nextTrackball);
      stepRotation.setFromUnitVectors(previousTrackball, nextTrackball);
      targetRotation.premultiply(stepRotation).normalize();

      const seconds = Math.max(
        0.008,
        (event.timeStamp - lastPointerTime) / 1000,
      );
      const angle = 2 * Math.acos(THREE.MathUtils.clamp(stepRotation.w, -1, 1));
      const sinHalf = Math.sqrt(
        Math.max(0, 1 - stepRotation.w * stepRotation.w),
      );

      if (sinHalf > 0.0001 && angle > 0.0001) {
        measuredVelocity
          .set(stepRotation.x, stepRotation.y, stepRotation.z)
          .divideScalar(sinHalf)
          .multiplyScalar(Math.min(angle / seconds, 8));
        angularVelocity.lerp(measuredVelocity, 0.55);
      }

      previousTrackball.copy(nextTrackball);
      lastPointerTime = event.timeStamp;
      lastInteraction = elapsed;

      if (motion.matches) {
        orb.quaternion.copy(targetRotation);
        draw();
      }
    }

    function endPointer(event: PointerEvent, cancelled: boolean) {
      if (event.pointerId !== pointerId) return;

      const releasedId = pointerId;
      pointerId = null;
      pressTarget = 0;
      host!.style.cursor = "grab";
      lastInteraction = elapsed;

      if (!cancelled && !didDrag && hasPressHit) triggerImpact(pressHit);

      if (cancelled || !didDrag || event.timeStamp - lastPointerTime > 100) {
        angularVelocity.set(0, 0, 0);
      }

      if (host!.hasPointerCapture(releasedId))
        host!.releasePointerCapture(releasedId);
    }

    function onPointerUp(event: PointerEvent) {
      endPointer(event, false);
    }
    function onPointerCancel(event: PointerEvent) {
      endPointer(event, true);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (
        ![
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Home",
          "Enter",
          " ",
        ].includes(event.key)
      )
        return;
      introStartedAt = null;
      idleDelay = interactionDelay;
      const step = 0.22;
      lastInteraction = elapsed;
      angularVelocity.set(0, 0, 0);

      switch (event.key) {
        case "ArrowLeft":
          axis.set(0, 1, 0);
          break;
        case "ArrowRight":
          axis.set(0, -1, 0);
          break;
        case "ArrowUp":
          axis.set(1, 0, 0);
          break;
        case "ArrowDown":
          axis.set(-1, 0, 0);
          break;
        case "Home":
          event.preventDefault();
          targetRotation.identity();
          if (motion.matches) {
            orb.quaternion.identity();
            draw();
          }
          return;
        case "Enter":
        case " ":
          event.preventDefault();
          if (
            hitAt(
              host!.getBoundingClientRect().left + host!.clientWidth / 2,
              host!.getBoundingClientRect().top + host!.clientHeight / 2,
              pressHit,
            )
          )
            triggerImpact(pressHit);
          return;
        default:
          return;
      }

      event.preventDefault();
      stepRotation.setFromAxisAngle(axis, step);
      targetRotation.premultiply(stepRotation).normalize();

      if (motion.matches) {
        orb.quaternion.copy(targetRotation);
        draw();
      }
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    intersectionObserver.observe(host);

    if (interactive) {
      host.addEventListener("pointerdown", onPointerDown);
      host.addEventListener("pointermove", onPointerMove);
      host.addEventListener("pointerup", onPointerUp);
      host.addEventListener("pointercancel", onPointerCancel);
      host.addEventListener("lostpointercapture", onPointerCancel);
      host.addEventListener("keydown", onKeyDown);
    }
    document.addEventListener("visibilitychange", syncAnimation);
    motion.addEventListener("change", syncAnimation);

    // Uploads replace just this geometry; the WebGL renderer, shell, halo,
    // pointer controls, and ripple simulation are not recreated.
    function replaceMark(
      geometry: THREE.BufferGeometry,
      kind: number,
      original: boolean,
    ) {
      const previous = mark.geometry;
      mark.geometry = geometry;
      previous.dispose();
      mark.material.uniforms.uImageKind.value = kind;
      mark.material.uniforms.uOriginalColors.value = original ? 1 : 0;

      // Opt-in entrance begins only when the image geometry is ready.
      angularVelocity.set(0, 0, 0);
      idleDelay = interactionDelay;
      if (
        introSeconds > 0 &&
        !motion.matches &&
        kind !== 0 &&
        pointerId === null
      ) {
        introStartedAt = elapsed;
        targetRotation.copy(introRotation);
        orb.quaternion.copy(introRotation);
      } else {
        introStartedAt = null;
        targetRotation.identity();
        orb.quaternion.identity();
      }
      lastInteraction = elapsed;
      draw();
    }

    runtimeRef.current = {
      exportPng,
      setAppearance(next) {
        uniforms.uColor.value.set(next.color);
        uniforms.uHighlight.value.set(next.highlightColor);
        for (const material of particleMaterials) {
          material.blending = resolveBlending(next.blendMode);
        }
        draw();
      },
      load(source, mode, requestedColor) {
        let cancelled = false;
        if (!source) {
          if (mark.material.uniforms.uImageKind.value !== 0) {
            replaceMark(
              makePixelFort(markCount, size, depth, markScatter),
              0,
              false,
            );
          }
          statusRef.current?.({ state: "idle" });
          return () => {
            cancelled = true;
          };
        }

        statusRef.current?.({ state: "loading" });
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => {
          if (cancelled || disposed) return;
          try {
            const result = makeImageMark(
              image,
              markCount,
              photoCount,
              size,
              depth,
              mode,
              markScatter,
              overrideCount === undefined,
            );
            replaceMark(
              result.geometry,
              result.mode === "photo" ? 2 : 1,
              requestedColor === "original",
            );
            statusRef.current?.({ state: "ready", mode: result.mode });
          } catch (error) {
            if (!cancelled)
              statusRef.current?.({
                state: "error",
                message:
                  error instanceof Error && error.name !== "SecurityError"
                    ? error.message
                    : "Unable to read the image. Try a local SVG or photo.",
              });
          }
        };
        image.onerror = () => {
          if (cancelled || disposed) return;
          statusRef.current?.({
            state: "error",
            message:
              "Unable to open this image. Try another SVG, PNG, JPG or WebP.",
          });
        };
        image.src = source;

        return () => {
          cancelled = true;
          image.onload = null;
          image.onerror = null;
        };
      },
    };

    resize();
    syncAnimation();

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerCancel);
      host.removeEventListener("lostpointercapture", onPointerCancel);
      host.removeEventListener("keydown", onKeyDown);
      if (pointerId !== null && host.hasPointerCapture(pointerId)) {
        host.releasePointerCapture(pointerId);
      }
      document.removeEventListener("visibilitychange", syncAnimation);
      motion.removeEventListener("change", syncAnimation);

      runtimeRef.current = null;

      for (const layer of layers) {
        layer.geometry.dispose();
        layer.material.dispose();
      }

      burstPool.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [
    autoRotate,
    burstSize,
    burstStrength,
    haloRadius,
    introDuration,
    interactive,
    logoDepth,
    logoSize,
    particleCount,
    rotationSpeed,
    surfaceScatter,
    particleSize,
    particleSoftness,
    imageParticleCount,
    imageParticleSize,
    imageBrightness,
    logoScatter,
    haloDensity,
  ]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) {
      statusRef.current?.({
        state: "error",
        message: "WebGL is unavailable in this browser.",
      });
      return;
    }
    return runtime.load(source, imageMode, imageColor);
    // Re-run the image load when the renderer itself is recreated.
  }, [
    source,
    imageMode,
    imageColor,
    autoRotate,
    burstSize,
    burstStrength,
    haloRadius,
    introDuration,
    interactive,
    logoDepth,
    logoSize,
    particleCount,
    rotationSpeed,
    surfaceScatter,
    particleSize,
    particleSoftness,
    imageParticleCount,
    imageParticleSize,
    imageBrightness,
    logoScatter,
    haloDensity,
  ]);

  return (
    <div
      ref={hostRef}
      className={className}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "group" : undefined}
      aria-label={
        interactive
          ? "Interactive particle orb. Drag or use arrow keys to rotate; click or press Enter for a ripple; Home resets rotation."
          : undefined
      }
      aria-hidden={interactive ? undefined : true}
      style={{
        width: "100%",
        height,
        minHeight: height === "100%" ? 0 : 250,
        overflow: "hidden",
        position: "relative",
        cursor: interactive ? "grab" : undefined,
        touchAction: interactive ? touchAction : undefined,
        userSelect: "none",
        outlineOffset: 4,
      }}
    />
  );
}
