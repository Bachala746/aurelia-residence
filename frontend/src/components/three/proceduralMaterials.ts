"use client";

import * as THREE from "three";

export interface ProceduralTextureSet {
  travertineMap: THREE.CanvasTexture;
  travertineBumpMap: THREE.CanvasTexture;
  travertineRoughnessMap: THREE.CanvasTexture;
  bronzeMap: THREE.CanvasTexture;
  teakMap: THREE.CanvasTexture;
  waterBumpMap: THREE.CanvasTexture;
  windowInteriorMap: THREE.CanvasTexture;
  glassNormalMap: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  leafSprayMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  cityFacadeMap: THREE.CanvasTexture;
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

let sharedTextures: ProceduralTextureSet | null = null;

/**
 * Returns a cached singleton ProceduralTextureSet on the client so
 * LuxuryTowers and LandscapeEnvironment share GPU textures without
 * duplicating offscreen canvases or prematurely disposing shared maps.
 */
export function getSharedProceduralTextures(): ProceduralTextureSet {
  if (!sharedTextures) {
    sharedTextures = createProceduralTextures();
  }
  return sharedTextures;
}

/**
 * Generates crisp procedural textures in memory for architectural stone,
 * brushed bronze, teak, reflective glazing, water ripples, botanical foliage,
 * lawn turf, and distant Bangalore urban context.
 */
export function createProceduralTextures(): ProceduralTextureSet {
  // 1. Honed Roman Travertine (Albedo + Bump + Roughness)
  const travCanvas = createCanvas(512, 512);
  const travBumpCanvas = createCanvas(512, 512);
  const travRoughCanvas = createCanvas(512, 512);
  const tCtx = travCanvas.getContext("2d");
  const tbCtx = travBumpCanvas.getContext("2d");
  const trCtx = travRoughCanvas.getContext("2d");

  if (tCtx && tbCtx && trCtx) {
    tCtx.fillStyle = "#EDE5D6";
    tCtx.fillRect(0, 0, 512, 512);
    tbCtx.fillStyle = "#888888";
    tbCtx.fillRect(0, 0, 512, 512);
    trCtx.fillStyle = "#8A8A8A";
    trCtx.fillRect(0, 0, 512, 512);

    const blockW = 128;
    const blockH = 128;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const shift = (hash2(col, row) - 0.5) * 12;
        const r = Math.round(237 + shift);
        const g = Math.round(228 + shift * 0.9);
        const b = Math.round(213 + shift * 0.8);
        tCtx.fillStyle = `rgb(${r},${g},${b})`;
        tCtx.fillRect(col * blockW, row * blockH, blockW, blockH);

        const rVal = Math.round(125 + shift * 2.2);
        trCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
        trCtx.fillRect(col * blockW, row * blockH, blockW, blockH);
      }
    }

    for (let y = 0; y < 512; y += 2) {
      const n = hash2(y * 0.13, 7.1);
      const alpha = 0.02 + n * 0.045;
      tCtx.fillStyle =
        n > 0.5
          ? `rgba(165, 146, 120, ${alpha})`
          : `rgba(255, 252, 246, ${alpha})`;
      tCtx.fillRect(0, y, 512, 2);

      const bVal = Math.round(126 + (n - 0.5) * 28);
      tbCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      tbCtx.fillRect(0, y, 512, 2);
    }

    for (let i = 0; i < 420; i++) {
      const px = Math.floor(hash2(i, 1.3) * 512);
      const py = Math.floor(hash2(i, 9.7) * 512);
      const pw = 4 + Math.floor(hash2(i, 4.2) * 14);
      tCtx.fillStyle = "rgba(155, 138, 114, 0.09)";
      tCtx.fillRect(px, py, pw, 1);
      tbCtx.fillStyle = "rgb(100,100,100)";
      tbCtx.fillRect(px, py, pw, 1);
      trCtx.fillStyle = "rgb(168,168,168)";
      trCtx.fillRect(px, py, pw, 1);
    }

    tCtx.strokeStyle = "rgba(115, 102, 86, 0.22)";
    tCtx.lineWidth = 1.5;
    tbCtx.strokeStyle = "rgb(66,66,66)";
    tbCtx.lineWidth = 2;
    for (let i = 0; i <= 512; i += blockH) {
      tCtx.beginPath();
      tCtx.moveTo(0, i);
      tCtx.lineTo(512, i);
      tCtx.stroke();

      tbCtx.beginPath();
      tbCtx.moveTo(0, i);
      tbCtx.lineTo(512, i);
      tbCtx.stroke();
    }
    for (let row = 0; row < 4; row++) {
      const offset = (row % 2) * 64;
      for (let x = offset; x < 512; x += blockW) {
        tCtx.beginPath();
        tCtx.moveTo(x, row * blockH);
        tCtx.lineTo(x, (row + 1) * blockH);
        tCtx.stroke();

        tbCtx.beginPath();
        tbCtx.moveTo(x, row * blockH);
        tbCtx.lineTo(x, (row + 1) * blockH);
        tbCtx.stroke();
      }
    }
  }

  const travertineMap = new THREE.CanvasTexture(travCanvas);
  travertineMap.wrapS = THREE.RepeatWrapping;
  travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(3, 2);
  travertineMap.colorSpace = THREE.SRGBColorSpace;

  const travertineBumpMap = new THREE.CanvasTexture(travBumpCanvas);
  travertineBumpMap.wrapS = THREE.RepeatWrapping;
  travertineBumpMap.wrapT = THREE.RepeatWrapping;
  travertineBumpMap.repeat.set(3, 2);

  const travertineRoughnessMap = new THREE.CanvasTexture(travRoughCanvas);
  travertineRoughnessMap.wrapS = THREE.RepeatWrapping;
  travertineRoughnessMap.wrapT = THREE.RepeatWrapping;
  travertineRoughnessMap.repeat.set(3, 2);

  // 2. Anodized Brushed Champagne Bronze
  const bronzeCanvas = createCanvas(256, 256);
  const bCtx = bronzeCanvas.getContext("2d");
  if (bCtx) {
    const grad = bCtx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#D7B476");
    grad.addColorStop(0.5, "#C39B5A");
    grad.addColorStop(1, "#D0AA6C");
    bCtx.fillStyle = grad;
    bCtx.fillRect(0, 0, 256, 256);

    for (let x = 0; x < 256; x++) {
      const n = hash2(x, 3.1);
      bCtx.fillStyle =
        n > 0.5
          ? `rgba(255, 244, 214, ${0.03 + n * 0.06})`
          : `rgba(82, 58, 28, ${0.03 + n * 0.06})`;
      bCtx.fillRect(x, 0, 1, 256);
    }
  }
  const bronzeMap = new THREE.CanvasTexture(bronzeCanvas);
  bronzeMap.wrapS = THREE.RepeatWrapping;
  bronzeMap.wrapT = THREE.RepeatWrapping;
  bronzeMap.repeat.set(2, 4);
  bronzeMap.colorSpace = THREE.SRGBColorSpace;

  // 3. Oiled Teak Wood Planks
  const teakCanvas = createCanvas(512, 512);
  const wCtx = teakCanvas.getContext("2d");
  if (wCtx) {
    wCtx.fillStyle = "#7D5638";
    wCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      const tone = (hash2(y, 2.5) - 0.5) * 16;
      wCtx.fillStyle = `rgb(${Math.round(126 + tone)}, ${Math.round(86 + tone * 0.7)}, ${Math.round(56 + tone * 0.5)})`;
      wCtx.fillRect(0, y, 512, 30);
      wCtx.fillStyle = "rgba(32, 18, 10, 0.5)";
      wCtx.fillRect(0, y + 30, 512, 2);
    }
    for (let i = 0; i < 160; i++) {
      const gx = Math.floor(hash2(i, 5.1) * 512);
      const gy = Math.floor(hash2(i, 8.9) * 512);
      wCtx.fillStyle = "rgba(48, 26, 14, 0.14)";
      wCtx.fillRect(gx, gy, 80, 1);
    }
  }
  const teakMap = new THREE.CanvasTexture(teakCanvas);
  teakMap.wrapS = THREE.RepeatWrapping;
  teakMap.wrapT = THREE.RepeatWrapping;
  teakMap.repeat.set(4, 4);
  teakMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Dual-Frequency Water Ripple Bump Map
  const waterCanvas = createCanvas(256, 256);
  const pCtx = waterCanvas.getContext("2d");
  if (pCtx) {
    pCtx.fillStyle = "#808080";
    pCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const wave =
          Math.sin(x * 0.12 + y * 0.07) * 22 +
          Math.cos(y * 0.19 - x * 0.09) * 18 +
          Math.sin((x - y) * 0.28) * 10;
        const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
        pCtx.fillStyle = `rgb(${v},${v},${v})`;
        pCtx.fillRect(x, y, 2, 2);
      }
    }
  }
  const waterBumpMap = new THREE.CanvasTexture(waterCanvas);
  waterBumpMap.wrapS = THREE.RepeatWrapping;
  waterBumpMap.wrapT = THREE.RepeatWrapping;
  waterBumpMap.repeat.set(5, 2.5);

  // 5. Interior Glazing Warmth + Architectural Sheer Drapery & Ceiling Depth
  const winCanvas = createCanvas(512, 128);
  const gCtx = winCanvas.getContext("2d");
  if (gCtx) {
    const grad = gCtx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "#1A1816");
    grad.addColorStop(0.18, "#FFEAC2");
    grad.addColorStop(0.62, "#E3B87E");
    grad.addColorStop(0.9, "#69523D");
    grad.addColorStop(1, "#161412");
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 512, 128);

    for (let x = 0; x < 512; x += 64) {
      gCtx.fillStyle = "rgba(12, 14, 18, 0.58)";
      gCtx.fillRect(x, 0, 6, 128);
      gCtx.fillStyle = "rgba(255, 240, 202, 0.48)";
      gCtx.fillRect(x + 12, 14, 42, 16);
      gCtx.fillStyle = "rgba(35, 30, 26, 0.22)";
      gCtx.fillRect(x + 8, 16, 10, 96);
    }
  }
  const windowInteriorMap = new THREE.CanvasTexture(winCanvas);
  windowInteriorMap.wrapS = THREE.RepeatWrapping;
  windowInteriorMap.wrapT = THREE.ClampToEdgeWrapping;
  windowInteriorMap.colorSpace = THREE.SRGBColorSpace;

  // 6. Subtle Curtain-Wall Glass Micro-Bow Normal/Bump
  const glassCanvas = createCanvas(256, 128);
  const glCtx = glassCanvas.getContext("2d");
  if (glCtx) {
    glCtx.fillStyle = "#808080";
    glCtx.fillRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 32) {
      const paneGrad = glCtx.createLinearGradient(x, 0, x + 32, 0);
      paneGrad.addColorStop(0, "#747474");
      paneGrad.addColorStop(0.5, "#8E8E8E");
      paneGrad.addColorStop(1, "#747474");
      glCtx.fillStyle = paneGrad;
      glCtx.fillRect(x + 1, 2, 30, 124);
    }
  }
  const glassNormalMap = new THREE.CanvasTexture(glassCanvas);
  glassNormalMap.wrapS = THREE.RepeatWrapping;
  glassNormalMap.wrapT = THREE.ClampToEdgeWrapping;
  glassNormalMap.repeat.set(3, 1);

  // 7. Organic Tree Bark Texture
  const barkCanvas = createCanvas(128, 256);
  const bkCtx = barkCanvas.getContext("2d");
  if (bkCtx) {
    bkCtx.fillStyle = "#4B3B2E";
    bkCtx.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x += 3) {
      const n = hash2(x, 4.4);
      bkCtx.fillStyle =
        n > 0.5 ? "rgba(32, 24, 18, 0.35)" : "rgba(96, 78, 60, 0.25)";
      bkCtx.fillRect(x, 0, 2, 256);
    }
  }
  const barkMap = new THREE.CanvasTexture(barkCanvas);
  barkMap.wrapS = THREE.RepeatWrapping;
  barkMap.wrapT = THREE.RepeatWrapping;
  barkMap.colorSpace = THREE.SRGBColorSpace;

  // 8. Botanical Leaf-Spray Alpha Card Texture (for crisp organic tree canopies)
  const leafCanvas = createCanvas(256, 256);
  const lfCtx = leafCanvas.getContext("2d");
  if (lfCtx) {
    lfCtx.clearRect(0, 0, 256, 256);
    // Paint ~110 overlapping natural leaves radiating in an organic spray cluster
    for (let i = 0; i < 115; i++) {
      const angle = hash2(i, 1.1) * Math.PI * 2;
      const dist = Math.sqrt(hash2(i, 2.2)) * 88;
      const cx = 128 + Math.cos(angle) * dist;
      const cy = 128 + Math.sin(angle) * dist;
      const rx = 14 + hash2(i, 3.3) * 14;
      const ry = 8 + hash2(i, 4.4) * 8;
      const shade = Math.round(hash2(i, 5.5) * 40);

      lfCtx.save();
      lfCtx.translate(cx, cy);
      lfCtx.rotate(angle + (hash2(i, 6.6) - 0.5) * 0.9);
      lfCtx.beginPath();
      lfCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      lfCtx.fillStyle = `rgb(${215 + Math.round(shade * 0.6)}, ${230 + Math.round(shade * 0.5)}, ${210 + Math.round(shade * 0.4)})`;
      lfCtx.fill();
      lfCtx.restore();
    }
  }
  const leafSprayMap = new THREE.CanvasTexture(leafCanvas);
  leafSprayMap.colorSpace = THREE.SRGBColorSpace;

  // 9. Pinnate Palm Frond Alpha Texture
  const palmCanvas = createCanvas(256, 128);
  const pfCtx = palmCanvas.getContext("2d");
  if (pfCtx) {
    pfCtx.clearRect(0, 0, 256, 128);
    // Central rachis spine
    pfCtx.strokeStyle = "#B8D090";
    pfCtx.lineWidth = 4;
    pfCtx.beginPath();
    pfCtx.moveTo(8, 64);
    pfCtx.lineTo(246, 64);
    pfCtx.stroke();

    // Feathered palm leaflets along both sides
    for (let x = 22; x < 244; x += 8) {
      const taper = Math.sin(((x - 16) / 232) * Math.PI);
      const len = 14 + taper * 44;
      [-1, 1].forEach((dir) => {
        pfCtx.save();
        pfCtx.translate(x, 64);
        pfCtx.rotate(dir * 0.48);
        pfCtx.beginPath();
        pfCtx.ellipse(len * 0.42, dir * 2, len * 0.5, 3.2, 0, 0, Math.PI * 2);
        pfCtx.fillStyle = "#DCEAD0";
        pfCtx.fill();
        pfCtx.restore();
      });
    }
  }
  const palmFrondMap = new THREE.CanvasTexture(palmCanvas);
  palmFrondMap.colorSpace = THREE.SRGBColorSpace;

  // 10. Manicured Lawn Turf Texture
  const grassCanvas = createCanvas(256, 256);
  const grCtx = grassCanvas.getContext("2d");
  if (grCtx) {
    grCtx.fillStyle = "#34593C";
    grCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const gx = Math.floor(hash2(i, 1.7) * 256);
      const gy = Math.floor(hash2(i, 6.3) * 256);
      const light = hash2(i, 9.1) > 0.5;
      grCtx.fillStyle = light
        ? "rgba(92, 138, 86, 0.24)"
        : "rgba(26, 52, 32, 0.28)";
      grCtx.fillRect(gx, gy, 2, 4);
    }
  }
  const grassMap = new THREE.CanvasTexture(grassCanvas);
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.repeat.set(8, 12);
  grassMap.colorSpace = THREE.SRGBColorSpace;

  // 11. Subtle Distant Bangalore Building Facade Grid
  const cityCanvas = createCanvas(256, 256);
  const cCtx = cityCanvas.getContext("2d");
  if (cCtx) {
    cCtx.fillStyle = "#2A2E37";
    cCtx.fillRect(0, 0, 256, 256);
    for (let y = 10; y < 250; y += 16) {
      cCtx.fillStyle = "rgba(18, 22, 28, 0.55)";
      cCtx.fillRect(0, y, 256, 8);
      for (let x = 8; x < 248; x += 20) {
        const lit = hash2(x, y) > 0.62;
        cCtx.fillStyle = lit
          ? "rgba(255, 222, 165, 0.42)"
          : "rgba(95, 118, 140, 0.2)";
        cCtx.fillRect(x, y + 1, 12, 6);
      }
    }
  }
  const cityFacadeMap = new THREE.CanvasTexture(cityCanvas);
  cityFacadeMap.wrapS = THREE.RepeatWrapping;
  cityFacadeMap.wrapT = THREE.RepeatWrapping;
  cityFacadeMap.colorSpace = THREE.SRGBColorSpace;

  return {
    travertineMap,
    travertineBumpMap,
    travertineRoughnessMap,
    bronzeMap,
    teakMap,
    waterBumpMap,
    windowInteriorMap,
    glassNormalMap,
    barkMap,
    leafSprayMap,
    palmFrondMap,
    grassMap,
    cityFacadeMap,
  };
}
