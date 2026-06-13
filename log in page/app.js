const canvas = document.getElementById('glass-canvas');
const secureWord = document.getElementById('access');
const flash = document.getElementById('flash');
const status = document.getElementById('hud-status');
const timeEl = document.getElementById('hud-time');
const idInput = document.getElementById('fid');
const pwInput = document.getElementById('fpw');
const prismEl = document.querySelector('.prism');
const coordsEl = document.getElementById('hud-coords');

let statusTimer;
const pointer = { nx: 0, ny: 0 };
const cursorCoords = { x: -100, y: -100, cx: -100, cy: -100 };
let cursorScale = 1.0;
let cursorRotation = -19;
let textMat; // Make available to input handlers
let cachedInnerWidth = window.innerWidth; // Cache to avoid layout reflow in render loop

// ── Adaptive frame-rate throttle ──────────────────────────────────────────────
// Active:  30 fps  — smooth monolith follow, half the GPU cost of 60 fps.
// Idle:     8 fps  — cursor still for >600ms; nearly zero GPU load.
// The prism cursor and all CSS run at 100% native rate regardless.
const ACTIVE_FPS      = 30;
const IDLE_FPS        = 8;
const ACTIVE_INTERVAL = 1000 / ACTIVE_FPS;   // ~33 ms
const IDLE_INTERVAL   = 1000 / IDLE_FPS;     // 125 ms
const IDLE_DELAY_MS   = 600;        // ms of cursor stillness before going idle
let   _isIdle         = false;
let   _idleTimer      = null;
let   _lastRafTime    = 0;
let   _rafId          = null;
let   _lastWakeMs     = 0; // gate so _wakeRenderer doesn't spam setTimeout 200x/sec

function _wakeRenderer() {
  const n = performance.now();
  // Only reset the idle timer at most every 50ms (20x/sec) to minimise setTimeout churn.
  if (!_isIdle && n - _lastWakeMs < 50) return;
  _lastWakeMs = n;
  _isIdle = false;
  clearTimeout(_idleTimer);
  _idleTimer = setTimeout(() => { _isIdle = true; }, IDLE_DELAY_MS);
}
// ─────────────────────────────────────────────────────────────────────────────

// Highly-efficient canvas grain texture generator to replace heavy SVG filter on GPU
function initGrain() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(128, 128);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const val = Math.floor(Math.random() * 255);
    data[i] = val;
    data[i+1] = val;
    data[i+2] = val;
    data[i+3] = 18; // Subtle noise level (18/255 opacity)
  }
  ctx.putImageData(imgData, 0, 0);
  const grainEl = document.querySelector('.grain');
  if (grainEl) {
    grainEl.style.backgroundImage = `url(${canvas.toDataURL()})`;
  }
}


function tick() {
  const d = new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  timeEl.textContent = `${yyyy}.${mm}.${dd} UTC`;
}

function showStatus(msg, type = 'info', dur = 2600) {
  clearTimeout(statusTimer);
  status.textContent = msg;
  status.classList.remove('is-error', 'is-success');
  status.classList.add('is-visible');
  if (type === 'error') status.classList.add('is-error');
  if (type === 'success') status.classList.add('is-success');
  if (dur > 0) statusTimer = setTimeout(() => {
    status.classList.remove('is-visible', 'is-error', 'is-success');
    status.textContent = '';
  }, dur);
}

function createReflectiveEnvMap(renderer) {
  const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(256, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat
  });

  const cubeCamera = new THREE.CubeCamera(0.1, 15, cubeRenderTarget);
  const envScene = new THREE.Scene();

  envScene.background = new THREE.Color(0x050505);
  envScene.add(new THREE.AmbientLight(0xffffff, 0.2));

  // High contrast white panels to reflect on glass bevels
  const panelMat1 = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const panelMat2 = new THREE.MeshBasicMaterial({ color: 0xccccff });

  const p1 = new THREE.Mesh(new THREE.BoxGeometry(4, 12, 1), panelMat1);
  p1.position.set(-6, 4, 6);
  p1.rotation.y = Math.PI / 4;
  envScene.add(p1);

  const p2 = new THREE.Mesh(new THREE.BoxGeometry(3, 8, 1), panelMat2);
  p2.position.set(6, 2, 4);
  p2.rotation.y = -Math.PI / 4;
  envScene.add(p2);

  const p3 = new THREE.Mesh(new THREE.BoxGeometry(8, 1, 8), panelMat1);
  p3.position.set(0, 8, 0);
  envScene.add(p3);

  cubeCamera.update(renderer, envScene);
  return cubeRenderTarget.texture;
}

function createBackgroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const w = canvas.width;
  const h = canvas.height;

  // 1. Linear gradient (90deg, #010202 0%, #090b0a 30%, #121413 50%, #070808 72%, #010202 100%)
  const linGrad = ctx.createLinearGradient(0, 0, w, 0);
  linGrad.addColorStop(0.0, '#010202');
  linGrad.addColorStop(0.3, '#090b0a');
  linGrad.addColorStop(0.5, '#121413');
  linGrad.addColorStop(0.72, '#070808');
  linGrad.addColorStop(1.0, '#010202');
  ctx.fillStyle = linGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Radial gradient 1: circle at 50% 42%, rgba(75,75,72,0.35), transparent 28%
  ctx.globalCompositeOperation = 'screen';
  const radGrad1 = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, w * 0.28);
  radGrad1.addColorStop(0, 'rgba(75, 75, 72, 0.35)');
  radGrad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radGrad1;
  ctx.fillRect(0, 0, w, h);

  // 3. Radial gradient 2: circle at 50% 50%, rgba(40,43,42,0.34), transparent 44%
  const radGrad2 = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.44);
  radGrad2.addColorStop(0, 'rgba(40, 43, 42, 0.34)');
  radGrad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radGrad2;
  ctx.fillRect(0, 0, w, h);

  // 4. Vignette: radial-gradient(ellipse at 50% 50%, transparent 0 38%, rgba(0,0,0,0.30) 70%, rgba(0,0,0,0.86) 100%)
  ctx.globalCompositeOperation = 'multiply';
  const vigGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.38, w * 0.5, h * 0.5, w * 0.70);
  vigGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  vigGrad.addColorStop(0.6, 'rgba(180, 180, 180, 0.7)');
  vigGrad.addColorStop(1.0, 'rgba(35, 35, 35, 0.14)');
  ctx.fillStyle = vigGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.needsUpdate = true;
  return texture;
}

function createTextTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = '900 320px "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif';
  ctx.fillStyle = 'rgba(160, 160, 160, 0.44)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = '-16px';
  }

  ctx.fillText('SECURE', canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (THREE.sRGBEncoding) {
    texture.encoding = THREE.sRGBEncoding;
  }
  texture.needsUpdate = true;
  return texture;
}

function makeMonolith() {
  if (!window.THREE || !canvas) return;

  const R = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: "high-performance" });
  // Capping pixel ratio at 1.0 to minimise transmission buffer size on high-DPI screens
  // The physical transmission effect scales with (pixelRatio^2) — going 1.35->1.0 cuts GPU work ~45%
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.0));
  R.setSize(window.innerWidth, window.innerHeight);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.4;
  if (R.outputColorSpace !== undefined) {
    R.outputColorSpace = THREE.SRGBColorSpace;
  } else if (R.outputEncoding !== undefined) {
    R.outputEncoding = THREE.sRGBEncoding;
  }

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(22, innerWidth / innerHeight, 0.1, 100);
  cam.position.set(0, 0, 10);

  // Generate and set environment map
  const envMap = createReflectiveEnvMap(R);
  envMap.mapping = THREE.CubeReflectionMapping; // CRITICAL!
  scene.environment = envMap;

  // ═══ BACKGROUND GRADIENTS ═══
  const bgTex = createBackgroundTexture();
  const bgGeo = new THREE.PlaneGeometry(30, 22);
  const bgMat = new THREE.MeshBasicMaterial({
    map: bgTex,
    transparent: false,
    depthWrite: true
  });
  const bgMesh = new THREE.Mesh(bgGeo, bgMat);
  bgMesh.position.set(0, 0, -4);
  bgMesh.renderOrder = 0;
  scene.add(bgMesh);

  const G = new THREE.Group();
  scene.add(G);

  // Dimensions
  const W = 2.6, H = 3.2, D = 0.6;
  const radius = 0.15; // rounded corners
  const bevelSize = 0.05; // clean premium bevels
  const bevelThickness = 0.05;

  // ═══ SHAPE WITH HOLE ═══
  const shape = new THREE.Shape();
  // Rounded Rect (CCW)
  shape.moveTo(-W/2 + radius, -H/2);
  shape.lineTo(W/2 - radius, -H/2);
  shape.quadraticCurveTo(W/2, -H/2, W/2, -H/2 + radius);
  shape.lineTo(W/2, H/2 - radius);
  shape.quadraticCurveTo(W/2, H/2, W/2 - radius, H/2);
  shape.lineTo(-W/2 + radius, H/2);
  shape.quadraticCurveTo(-W/2, H/2, -W/2, H/2 - radius);
  shape.lineTo(-W/2, -H/2 + radius);
  shape.quadraticCurveTo(-W/2, -H/2, -W/2 + radius, -H/2);

  // Keyhole cutout (CW)
  const hole = new THREE.Path();
  const holeY = 0.08;
  const holeR = 0.22;
  const steps = 32;
  const holePoints = [];
  for (let i = 0; i <= steps; i++) {
    const theta = Math.PI * 1.25 - (i / steps) * Math.PI * 1.5;
    const x = holeR * Math.cos(theta);
    const y = holeY + holeR * Math.sin(theta);
    holePoints.push(new THREE.Vector2(x, y));
  }
  holePoints.push(new THREE.Vector2(0.13, -0.44));
  holePoints.push(new THREE.Vector2(-0.13, -0.44));
  hole.setFromPoints(holePoints);
  shape.holes.push(hole);

  const extrudeSettings = {
    depth: D - bevelThickness * 2,
    bevelEnabled: true,
    bevelSegments: 3, // Reduced from 6 for ~50% geometry speedup without losing premium edge curvature
    steps: 1,
    bevelSize: bevelSize,
    bevelThickness: bevelThickness
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);

  // Premium, highly transmissive refractive glass material
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdddddd, // slightly smoky tint
    transparent: false,
    opacity: 1.0,
    roughness: 0.02,
    metalness: 0.0,
    ior: 1.52,
    transmission: 1.0,
    thickness: 1.4,
    clearcoat: 1.0,
    clearcoatRoughness: 0.0,
    envMapIntensity: 2.2,
    depthWrite: true
  });

  const mesh = new THREE.Mesh(geo, glassMat);
  mesh.position.z = -D / 2;
  mesh.renderOrder = 2; // Render glass block second (so it overlays and refracts the text)
  G.add(mesh);

  // ═══ BACKGROUND SECURE TEXT IN WEBGL ═══
  const textTex = createTextTexture();
  const textGeo = new THREE.PlaneGeometry(9.6, 2.4);
  textMat = new THREE.MeshBasicMaterial({
    map: textTex,
    transparent: false,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
    depthWrite: true
  });
  const textMesh = new THREE.Mesh(textGeo, textMat);
  textMesh.position.set(0, 0, -1.8);
  textMesh.renderOrder = 1; // Render text first so it goes into the transmission buffer
  scene.add(textMesh);

  // ═══ LIGHTING ═══
  const frontSpecLight = new THREE.DirectionalLight(0xffffff, 3.5);
  frontSpecLight.position.set(2, 3, 8);
  scene.add(frontSpecLight);

  const topLight = new THREE.DirectionalLight(0xffffff, 1.5);
  topLight.position.set(0, 9, 2);
  scene.add(topLight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.45));

  // Initial rotations
  G.rotation.x = -0.16;
  G.rotation.y = 0.32;

  let isCracked = false;
  let shakeIntensity = 0.0;

  function getPointAtPathRadius(path, radius, cx, cy) {
    for (let i = 0; i < path.length - 1; i++) {
      const p1 = path[i];
      const p2 = path[i+1];
      const r1 = Math.hypot(p1.x - cx, p1.y - cy);
      const r2 = Math.hypot(p2.x - cx, p2.y - cy);
      if (r1 <= radius && r2 >= radius) {
        const t = (radius - r1) / (r2 - r1 || 1);
        return new THREE.Vector2(
          p1.x + (p2.x - p1.x) * t,
          p1.y + (p2.y - p1.y) * t
        );
      }
    }
    return path[path.length - 1] ? new THREE.Vector2(path[path.length - 1].x, path[path.length - 1].y) : null;
  }

  function convertBumpToNormalMap(bumpCanvas, strength = 1.0) {
    const width = bumpCanvas.width;
    const height = bumpCanvas.height;
    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = width;
    normalCanvas.height = height;
    
    const bCtx = bumpCanvas.getContext('2d');
    const nCtx = normalCanvas.getContext('2d');
    
    const bumpData = bCtx.getImageData(0, 0, width, height);
    const bumpPixels = bumpData.data;
    
    const normalData = nCtx.createImageData(width, height);
    const normalPixels = normalData.data;
    
    // Smooth 3x3 Sobel operator to prevent aliasing
    const getVal = (x, y) => {
      const clampedX = Math.max(0, Math.min(width - 1, x));
      const clampedY = Math.max(0, Math.min(height - 1, y));
      return bumpPixels[(clampedY * width + clampedX) * 4] / 255.0;
    };
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const w00 = getVal(x - 1, y - 1);
        const w10 = getVal(x,     y - 1);
        const w20 = getVal(x + 1, y - 1);
        const w01 = getVal(x - 1, y);
        const w21 = getVal(x + 1, y);
        const w02 = getVal(x - 1, y + 1);
        const w12 = getVal(x,     y + 1);
        const w22 = getVal(x + 1, y + 1);
        
        // Sobel filter
        const dx = ((w20 + 2.0 * w21 + w22) - (w00 + 2.0 * w01 + w02)) * strength * 0.25;
        const dy = ((w02 + 2.0 * w12 + w22) - (w00 + 2.0 * w10 + w20)) * strength * 0.25;
        
        const nx = -dx;
        const ny = -dy;
        const nz = 0.12; // Lower value makes refraction sharp and deep
        
        const len = Math.hypot(nx, ny, nz);
        
        const r = Math.floor(((nx / len) + 1) * 127.5);
        const g = Math.floor(((ny / len) + 1) * 127.5);
        const b = Math.floor(((nz / len) + 1) * 127.5);
        
        const idx = (y * width + x) * 4;
        normalPixels[idx] = r;
        normalPixels[idx+1] = g;
        normalPixels[idx+2] = b;
        normalPixels[idx+3] = 255;
      }
    }
    
    nCtx.putImageData(normalData, 0, 0);
    return normalCanvas;
  }

  function crackMonolith() {
    if (isCracked) return;
    isCracked = true;

    // Generate crack maps procedurally (1024x1024 for high-speed normal map generation)
    const canvasSize = 1024;
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = canvasSize;
    bumpCanvas.height = canvasSize;
    const bCtx = bumpCanvas.getContext('2d');

    // Fill neutral white height
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, 0, canvasSize, canvasSize);

    const cx = canvasSize * 0.5;
    const cy = canvasSize * 0.475; // Centers perfectly on the keyhole in UV-space

    bCtx.lineCap = 'round';
    bCtx.lineJoin = 'round';

    const mainRadialPaths = [];
    const primaryPaths = [];
    const hairlinePaths = [];

    // 1. Generate 6 heavy Primary radial crack paths
    const numPrim = 6;
    const maxRadius = canvasSize * 0.9;
    const step = maxRadius / 10;

    for (let r = 0; r < numPrim; r++) {
      const angle = (r / numPrim) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      let currAngle = angle;
      const path = [{ x: cx, y: cy }];

      for (let s = 1; s <= 10; s++) {
        currAngle += (Math.random() - 0.5) * 0.05;
        const dist = s * step + (Math.random() - 0.5) * (step * 0.2);
        const nx = cx + Math.cos(currAngle) * dist;
        const ny = cy + Math.sin(currAngle) * dist;
        path.push({ x: nx, y: ny });

        // Spawn branching hairline cracks
        if (s >= 2 && s <= 6 && Math.random() < 0.45) {
          const branchAngle = currAngle + (Math.random() - 0.5) * 0.6;
          const branchPath = [{ x: nx, y: ny }];
          let bAngle = branchAngle;

          for (let bs = s + 1; bs <= 10; bs++) {
            bAngle += (Math.random() - 0.5) * 0.08;
            const bDist = (bs - s) * step + (Math.random() - 0.5) * (step * 0.3);
            const bx = nx + Math.cos(bAngle) * bDist;
            const by = ny + Math.sin(bAngle) * bDist;
            branchPath.push({ x: bx, y: by });
          }
          hairlinePaths.push(branchPath);
        }
      }
      primaryPaths.push(path);
      mainRadialPaths.push(path);
    }

    // Generate 18 Secondary/Hairline radial cracks
    const numHair = 18;
    for (let r = 0; r < numHair; r++) {
      const angle = (r / numHair) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      let currAngle = angle;
      const path = [{ x: cx, y: cy }];

      for (let s = 1; s <= 10; s++) {
        currAngle += (Math.random() - 0.5) * 0.08;
        const dist = s * step + (Math.random() - 0.5) * (step * 0.25);
        const nx = cx + Math.cos(currAngle) * dist;
        const ny = cy + Math.sin(currAngle) * dist;
        path.push({ x: nx, y: ny });
      }
      hairlinePaths.push(path);
      mainRadialPaths.push(path); // Combine all for shard generation
    }

    // Sort mainRadialPaths by start angle to keep shard geometry ordering correct
    mainRadialPaths.sort((a, b) => {
      const angA = Math.atan2(a[1].y - cy, a[1].x - cx);
      const angB = Math.atan2(b[1].y - cy, b[1].x - cx);
      return angA - angB;
    });

    const totalRadials = mainRadialPaths.length;

    // 2. Draw shard heights with random values on a separate canvas, then blur heavily
    const shardCanvas = document.createElement('canvas');
    shardCanvas.width = 512;
    shardCanvas.height = 512;
    const sCtx = shardCanvas.getContext('2d');
    sCtx.fillStyle = '#808080';
    sCtx.fillRect(0, 0, 512, 512);

    for (let r = 0; r < totalRadials; r++) {
      for (let s = 0; s < 10; s++) {
        const p0 = mainRadialPaths[r][s];
        const p1 = mainRadialPaths[(r + 1) % totalRadials][s];
        const p2 = mainRadialPaths[(r + 1) % totalRadials][s + 1];
        const p3 = mainRadialPaths[r][s + 1];

        if (p0 && p1 && p2 && p3) {
          const dev = 70 * (1.0 - s / 10);
          const heightVal = Math.floor(128 + (Math.random() - 0.5) * dev);
          sCtx.fillStyle = `rgb(${heightVal}, ${heightVal}, ${heightVal})`;
          
          sCtx.beginPath();
          sCtx.moveTo(p0.x / 2, p0.y / 2);
          sCtx.lineTo(p1.x / 2, p1.y / 2);
          sCtx.lineTo(p2.x / 2, p2.y / 2);
          sCtx.lineTo(p3.x / 2, p3.y / 2);
          sCtx.closePath();
          sCtx.fill();
        }
      }
    }

    const blurredCanvas = document.createElement('canvas');
    blurredCanvas.width = 512;
    blurredCanvas.height = 512;
    const blCtx = blurredCanvas.getContext('2d');
    blCtx.filter = 'blur(14px)'; // Smears shard boundaries slightly to create realistic glass slopes
    blCtx.drawImage(shardCanvas, 0, 0);

    // Draw the blurred gradient shards back onto the main bumpCanvas (scaled to 1024)
    bCtx.drawImage(blurredCanvas, 0, 0, 1024, 1024);

    // 3. Draw clean, sharp radial cracks in black (with stroke weight hierarchy)
    // Primary cracks (heavy)
    primaryPaths.forEach(path => {
      bCtx.beginPath();
      bCtx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        bCtx.lineTo(path[i].x, path[i].y);
      }
      bCtx.lineWidth = 1.2;
      bCtx.strokeStyle = '#000000';
      bCtx.stroke();
    });

    // Hairline cracks (fine)
    hairlinePaths.forEach(path => {
      bCtx.beginPath();
      bCtx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        bCtx.lineTo(path[i].x, path[i].y);
      }
      bCtx.lineWidth = 0.5;
      bCtx.strokeStyle = '#222222';
      bCtx.stroke();
    });

    // 4. Generate sparse, jagged concentric ring connections (straight lines)
    const numRings = 12;
    bCtx.beginPath();
    for (let ring = 1; ring <= numRings; ring++) {
      const radius = Math.pow(ring / numRings, 1.4) * maxRadius * 0.85;
      for (let r = 0; r < totalRadials; r++) {
        const idx = r % totalRadials;
        const nextIdx = (r + 1) % totalRadials;
        
        // Concentric probability: denser inside, sparser outside
        const drawProb = ring <= 3 ? 0.50 : ring <= 6 ? 0.25 : 0.08;
        if (Math.random() <= drawProb) {
          const p1 = getPointAtPathRadius(mainRadialPaths[idx], radius, cx, cy);
          const p2 = getPointAtPathRadius(mainRadialPaths[nextIdx], radius, cx, cy);
          if (p1 && p2) {
            bCtx.moveTo(p1.x, p1.y);
            bCtx.lineTo(p2.x, p2.y);
          }
        }
      }
    }
    bCtx.lineWidth = 0.6;
    bCtx.strokeStyle = '#222222';
    bCtx.stroke();

    // 5. Highly concentrated shattered glass impact center around keyhole
    bCtx.beginPath();
    // 140 tiny radial rays for crushed glass look
    for (let i = 0; i < 140; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 6 + Math.random() * 55;
      bCtx.moveTo(cx, cy);
      bCtx.lineTo(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist);
    }
    // 15 tiny concentric circles
    for (let i = 1; i <= 15; i++) {
      const r = 6 + i * 4.5;
      bCtx.moveTo(cx + r, cy);
      bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    bCtx.lineWidth = 0.6;
    bCtx.strokeStyle = '#000000';
    bCtx.stroke();

    // Apply a tiny blur to the entire bump canvas to anti-alias the cracks before generating the normal map
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvasSize;
    tempCanvas.height = canvasSize;
    const tCtx = tempCanvas.getContext('2d');
    tCtx.filter = 'blur(0.8px)';
    tCtx.drawImage(bumpCanvas, 0, 0);
    
    bCtx.clearRect(0, 0, canvasSize, canvasSize);
    bCtx.drawImage(tempCanvas, 0, 0);

    // 6. Convert the bump/height map into a high-quality normal map
    const normalCanvas = convertBumpToNormalMap(bumpCanvas, 2.5);
    const normalTexture = new THREE.CanvasTexture(normalCanvas);
    normalTexture.repeat.set(1 / 2.6, 1 / 3.2);
    normalTexture.offset.set(0.5, 0.5);
    normalTexture.wrapS = THREE.ClampToEdgeWrapping;
    normalTexture.wrapT = THREE.ClampToEdgeWrapping;
    normalTexture.needsUpdate = true;

    // 7. Create a clean, subtle Emissive Map (specular light-catching highlights)
    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = canvasSize;
    emissiveCanvas.height = canvasSize;
    const eCtx = emissiveCanvas.getContext('2d');
    eCtx.clearRect(0, 0, canvasSize, canvasSize);

    eCtx.lineCap = 'round';
    eCtx.lineJoin = 'round';

    // Draw primary cracks in white (slightly thicker)
    eCtx.beginPath();
    primaryPaths.forEach(path => {
      eCtx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        eCtx.lineTo(path[i].x, path[i].y);
      }
    });
    eCtx.lineWidth = 0.6;
    eCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    eCtx.stroke();

    // Draw hairline cracks in white (fainter)
    eCtx.beginPath();
    hairlinePaths.forEach(path => {
      eCtx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        eCtx.lineTo(path[i].x, path[i].y);
      }
    });
    eCtx.lineWidth = 0.35;
    eCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    eCtx.stroke();

    // Draw jagged concentric rings in white
    eCtx.beginPath();
    for (let ring = 1; ring <= numRings; ring++) {
      const radius = Math.pow(ring / numRings, 1.4) * maxRadius * 0.85;
      for (let r = 0; r < totalRadials; r++) {
        const idx = r % totalRadials;
        const nextIdx = (r + 1) % totalRadials;
        const drawProb = ring <= 3 ? 0.50 : ring <= 6 ? 0.25 : 0.08;
        if (Math.random() <= drawProb) {
          const p1 = getPointAtPathRadius(mainRadialPaths[idx], radius, cx, cy);
          const p2 = getPointAtPathRadius(mainRadialPaths[nextIdx], radius, cx, cy);
          if (p1 && p2) {
            eCtx.moveTo(p1.x, p1.y);
            eCtx.lineTo(p2.x, p2.y);
          }
        }
      }
    }
    eCtx.lineWidth = 0.35;
    eCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    eCtx.stroke();

    // Draw central impact cracks in white
    eCtx.beginPath();
    for (let i = 0; i < 140; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 6 + Math.random() * 55;
      eCtx.moveTo(cx, cy);
      eCtx.lineTo(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist);
    }
    for (let i = 1; i <= 15; i++) {
      const r = 6 + i * 4.5;
      eCtx.moveTo(cx + r, cy);
      eCtx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    eCtx.lineWidth = 0.45;
    eCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    eCtx.stroke();

    // Add a glowing crushed glass dust center in the emissive map
    const radGrad = eCtx.createRadialGradient(cx, cy, 6, cx, cy, 38);
    radGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.90)');
    radGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.70)');
    radGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.35)');
    radGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.00)');
    eCtx.fillStyle = radGrad;
    eCtx.beginPath();
    eCtx.arc(cx, cy, 38, 0, Math.PI * 2);
    eCtx.fill();

    const emissiveTexture = new THREE.CanvasTexture(emissiveCanvas);
    emissiveTexture.repeat.set(1 / 2.6, 1 / 3.2);
    emissiveTexture.offset.set(0.5, 0.5);
    emissiveTexture.wrapS = THREE.ClampToEdgeWrapping;
    emissiveTexture.wrapT = THREE.ClampToEdgeWrapping;
    emissiveTexture.needsUpdate = true;

    // Apply normalMap and emissiveMap dynamically
    glassMat.normalMap = normalTexture;
    glassMat.normalScale.set(2.6, 2.6); // Very high scale for intense, realistic glass refraction
    glassMat.emissiveMap = emissiveTexture;
    glassMat.emissive = new THREE.Color(0xffffff);
    glassMat.emissiveIntensity = 0.28; // Subtle glow
    glassMat.thickness = 2.4; // Increase glass thickness dynamically to warp the text behind it even more
    glassMat.roughness = 0.05; // Highly gloss with sharp specular hits on edges
    glassMat.needsUpdate = true;

    // Trigger physical impact camera shake
    shakeIntensity = 0.25;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    cachedInnerWidth = w; // Keep cache in sync with actual width
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const s = w < 700 ? 0.60 : h < 720 ? 0.70 : 0.85;
    G.scale.setScalar(s);
    G.position.x = 0;
    G.position.y = w < 700 ? 0.05 : 0.15;
    
    if (textMesh) {
      textMesh.scale.setScalar(s);
      textMesh.position.y = G.position.y;
    }
  }

  function render(now) {
    // Skip rendering entirely when the browser tab is hidden to save CPU
    if (document.hidden) return;

    _rafId = requestAnimationFrame(render);

    // ── Adaptive throttle ──────────────────────────────────────────────────────
    const shaking = shakeIntensity > 0.005;
    const interval = (_isIdle && !shaking) ? IDLE_INTERVAL : ACTIVE_INTERVAL;
    if (now - _lastRafTime < interval) return;
    _lastRafTime = now;
    // ──────────────────────────────────────────────────────────────────────────
    // ──────────────────────────────────────────────────────────────────────────

    const t = now * 0.001;

    // Smooth cursor rotation tracking
    const tgtY = pointer.nx * 0.35 + 0.32;
    const tgtX = -pointer.ny * 0.15 - 0.16;

    // Skip trivial micro-updates when idle to avoid a full GPU re-render
    const dyY = tgtY - G.rotation.y;
    const dyX = tgtX - G.rotation.x;
    G.rotation.y += dyY * 0.05;
    G.rotation.x += dyX * 0.05;

    // Tactile screen shake impact on crack
    // Use cachedInnerWidth to avoid triggering a layout reflow on every frame
    if (shaking) {
      _wakeRenderer(); // keep full rate during shake
      G.position.x = (Math.random() - 0.5) * shakeIntensity;
      G.position.y = (Math.random() - 0.5) * shakeIntensity + (cachedInnerWidth < 700 ? 0.05 : 0.15);
      shakeIntensity *= 0.88;
    } else {
      G.position.x = 0;
      G.position.y = cachedInnerWidth < 700 ? 0.05 : 0.15;
    }

    G.rotation.z = -0.01 + Math.sin(t * 0.4) * 0.003;

    R.render(scene, cam);
  }

  // ── Shared login handler (called by Enter key + mobile tap button) ──
  function attemptLogin() {
    if (document.body.classList.contains('state-register')) return;
    const uid = idInput.value.trim(), pw = pwInput.value;
    if (!uid || !pw) { showStatus('ERROR: CREDENTIALS REQUIRED', 'error'); return; }
    if (pw.length < 4) { showStatus('ERROR: ACCESS_CODE TOO SHORT', 'error'); return; }

    const isGranted = (pw === '1234' || pw === '0000' || uid === 'admin' || pw === 'admin' || (window.customUser && uid === window.customUser && pw === window.customPass));

    flash.style.opacity = '0.7';
    if (textMat) textMat.color.setRGB(0.35, 0.35, 0.35);
    secureWord.style.opacity = '0.35';
    showStatus('OBSIDIAN HANDSHAKE...', 'info', 0);

    setTimeout(() => {
      flash.style.opacity = '0';
      if (textMat) textMat.color.setRGB(1.0, 1.0, 1.0);
      secureWord.style.opacity = '1';
      
      if (isGranted) {
        showStatus('■ ACCESS GRANTED // SECURE CHANNEL OPEN', 'success', 3000);
        crackMonolith();
      } else {
        showStatus('ERROR: INVALID ACCESS CODE // ACCESS DENIED', 'error', 3000);
      }
    }, 1200);
  }

  // Desktop: Enter key triggers login
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    attemptLogin();
  });

  // Mobile: tap button triggers login
  const btnAuthenticate = document.getElementById('btn-authenticate');
  if (btnAuthenticate) {
    btnAuthenticate.addEventListener('click', attemptLogin);
  }

  // Authorization Form Navigation Toggles
  const btnToReg = document.getElementById('btn-to-register');
  const btnToLogin = document.getElementById('btn-to-login');
  const btnSubmitReg = document.getElementById('btn-submit-register');

  if (btnToReg) {
    btnToReg.addEventListener('click', () => {
      document.body.classList.add('state-register');
      showStatus('REGISTRATION SHIELD INITIATED', 'info', 2000);
      setTimeout(() => document.getElementById('rfid').focus(), 100);
    });
  }

  if (btnToLogin) {
    btnToLogin.addEventListener('click', () => {
      document.body.classList.remove('state-register');
      showStatus('LOGIN MODULE INITIATED', 'info', 2000);
      setTimeout(() => idInput.focus(), 100);
    });
  }

  if (btnSubmitReg) {
    btnSubmitReg.addEventListener('click', () => {
      const regId = document.getElementById('rfid').value.trim();
      const regPw = document.getElementById('rfpw').value;
      if (!regId || !regPw) {
        showStatus('ERROR: COMPLETE ALL SECURITY FIELDS', 'error');
        return;
      }
      if (regPw.length < 4) {
        showStatus('ERROR: ACCESS_CODE REQUIREMENT: 4+ CHARS', 'error');
        return;
      }

      showStatus('WRITING ENCRYPTED IDENT...', 'info', 1000);
      setTimeout(() => {
        // Commit credentials globally
        window.customUser = regId;
        window.customPass = regPw;
        showStatus('■ ACCESS CODE COMMIT SUCCESSFUL // USER READY', 'success', 3000);
        
        // Slide back to Login View and auto-fill USER_ID
        document.body.classList.remove('state-register');
        idInput.value = regId;
        pwInput.value = '';
        setTimeout(() => pwInput.focus(), 200);
      }, 900);
    });
  }

  window.addEventListener('resize', resize);
  resize();
  _rafId = requestAnimationFrame(render);

  // Resume rendering when the user returns to this tab
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      _lastRafTime = 0; // force immediate frame on tab restore
      _rafId = requestAnimationFrame(render);
    }
  });
}

initGrain();
tick(); setInterval(tick, 1000);
makeMonolith();

// Mouse Event Listeners for Parallax Coords & Instant Custom Cursor Positioning
// The prism cursor itself moves instantly (CSS transform — no throttle needed).
// We only feed pointer.nx/ny into the RAF loop, so no need to debounce that either.
document.addEventListener('mousemove', e => {
  pointer.nx = (e.clientX / (innerWidth || 1) - 0.5) * 2;
  pointer.ny = (e.clientY / (innerHeight || 1) - 0.5) * 2;

  // Wake the renderer so it runs at full rate while the cursor is moving
  _wakeRenderer();

  // Instant direct cursor translation — bypasses RAF entirely for zero-lag cursor feel
  if (prismEl) {
    prismEl.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-30px, -5px) rotate(-19deg)`;
  }
  // coordsEl is display:none — skip string formatting entirely
});

document.addEventListener('mouseleave', () => {
  pointer.nx = 0;
  pointer.ny = 0;
});

// ══════════════════════════════════════════════════════════════════════════════
// ANTI-INSPECT SHIELD
// Blocks right-click context menu and all common browser DevTools shortcuts.
// Note: determined users can still open DevTools before page load; this
// prevents casual / accidental inspection only.
// ══════════════════════════════════════════════════════════════════════════════

// 1. Disable right-click context menu
document.addEventListener('contextmenu', e => e.preventDefault());

// 2. Disable DevTools keyboard shortcuts
document.addEventListener('keydown', e => {
  const ctrl  = e.ctrlKey  || e.metaKey;  // Ctrl on Win/Linux, Cmd on Mac
  const shift = e.shiftKey;
  const key   = e.key;

  // F12 — DevTools toggle (all browsers)
  if (key === 'F12') { e.preventDefault(); return; }

  // Ctrl+Shift+I — DevTools (Chrome, Edge, Firefox)
  if (ctrl && shift && (key === 'I' || key === 'i')) { e.preventDefault(); return; }

  // Ctrl+Shift+J — Console (Chrome, Edge)
  if (ctrl && shift && (key === 'J' || key === 'j')) { e.preventDefault(); return; }

  // Ctrl+Shift+C — Inspector / element picker (Chrome, Edge, Firefox)
  if (ctrl && shift && (key === 'C' || key === 'c')) { e.preventDefault(); return; }

  // Ctrl+Shift+K — Web Console (Firefox)
  if (ctrl && shift && (key === 'K' || key === 'k')) { e.preventDefault(); return; }

  // Ctrl+U — View Page Source
  if (ctrl && (key === 'U' || key === 'u')) { e.preventDefault(); return; }

  // Ctrl+S — Save page (prevents saving the raw HTML)
  if (ctrl && (key === 'S' || key === 's')) { e.preventDefault(); return; }
});
