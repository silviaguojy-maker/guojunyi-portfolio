const canvas = document.querySelector("#light-canvas");
const homePage = document.querySelector(".home-page");
const lightScrollWrap = document.querySelector(".light-scroll-wrap");
const context = canvas.getContext("2d", { alpha: true });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A small light-field buffer is smoothly enlarged by the browser. This gives the
// gradient a naturally diffused character without animating expensive CSS filters.
const fieldSize = 80;
const fieldCanvas = document.createElement("canvas");
const fieldContext = fieldCanvas.getContext("2d", { alpha: true });
fieldCanvas.width = fieldSize;
fieldCanvas.height = fieldSize;
const fieldImage = fieldContext.createImageData(fieldSize, fieldSize);
const fieldPixels = fieldImage.data;
const fieldX = new Float32Array(fieldSize * fieldSize);
const fieldY = new Float32Array(fieldSize * fieldSize);

for (let y = 0; y < fieldSize; y += 1) {
  for (let x = 0; x < fieldSize; x += 1) {
    const index = y * fieldSize + x;
    fieldX[index] = (x / (fieldSize - 1) - 0.5) * 2.6;
    fieldY[index] = (y / (fieldSize - 1) - 0.5) * 2.6;
  }
}

let width = 0;
let height = 0;
let dpr = 1;
let introTarget = 0;
let introProgress = 0;
let introStarted = false;

const pointer = {
  active: false,
  targetInfluence: 0,
  targetX: 0,
  targetY: 0,
  x: 0,
  y: 0,
  velocityX: 0,
  velocityY: 0,
  influence: 0,
  ripple: 0,
};
const ripples = [];
let lastRippleTime = 0;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.offsetWidth;
  height = canvas.offsetHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateLightScrollTransform() {
  if (!lightScrollWrap) return;

  const easing = reducedMotion ? 1 : 0.065;
  introProgress += (introTarget - introProgress) * easing;

  if (Math.abs(introProgress - introTarget) < 0.001) {
    introProgress = introTarget;
  }

  const eased = introProgress * introProgress * (3 - 2 * introProgress);
  const scale = 1.9 + (1 - 1.9) * eased;
  const offsetY = (1 - eased) * window.innerHeight * 0.08;
  const textProgress = smoothstep(0.18, 0.82, introProgress);
  const textOffsetY = (1 - textProgress) * 18;
  const introHint = introStarted ? 0 : 1;

  lightScrollWrap.style.setProperty("--light-scroll-scale", scale.toFixed(4));
  lightScrollWrap.style.setProperty("--light-scroll-y", `${offsetY.toFixed(2)}px`);
  lightScrollWrap.style.setProperty("--light-intro-brightness", (1 + introHint * pointer.influence * 0.12).toFixed(4));
  lightScrollWrap.style.setProperty("--light-hover-scale", (1 + introHint * pointer.influence * 0.018).toFixed(4));

  if (homePage) {
    homePage.style.setProperty("--typography-opacity", textProgress.toFixed(4));
    homePage.style.setProperty("--typography-y", `${textOffsetY.toFixed(2)}px`);
    homePage.classList.toggle("is-layout-visible", textProgress > 0.82);
  }
}

function updatePointer(event) {
  const bounds = canvas.getBoundingClientRect();
  const radius = Math.min(bounds.width, bounds.height) * 0.36;
  const nextX = (event.clientX - bounds.left - bounds.width / 2) / radius;
  const nextY = (event.clientY - bounds.top - bounds.height / 2) / radius;
  const distance = Math.hypot(nextX, nextY);
  const inside = distance < 1.32;

  pointer.velocityX += (nextX - pointer.targetX) * 0.22;
  pointer.velocityY += (nextY - pointer.targetY) * 0.22;
  pointer.targetX = nextX;
  pointer.targetY = nextY;
  pointer.active = inside;
  pointer.targetInfluence = inside ? 1 - smoothstep(0.55, 1.32, distance) * 0.3 : 0;

  const now = performance.now();
  if (inside && now - lastRippleTime > 170) {
    lastRippleTime = now;
    pointer.ripple = Math.min(1, pointer.ripple + 0.34);
    ripples.push({ x: nextX, y: nextY, born: now });
    if (ripples.length > 5) ripples.shift();
  }
}

canvas.addEventListener("pointerenter", updatePointer);
canvas.addEventListener("pointermove", updatePointer);
canvas.addEventListener("pointerleave", () => {
  pointer.active = false;
  pointer.targetInfluence = 0;
});

lightScrollWrap?.addEventListener("click", () => {
  introStarted = true;
  introTarget = 1;
  pointer.ripple = Math.min(1, pointer.ripple + 0.42);
});

function smoothstep(edge0, edge1, value) {
  const amount = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return amount * amount * (3 - 2 * amount);
}

function blob(x, y, centerX, centerY, radiusX, radiusY, cosine, sine) {
  const dx = x - centerX;
  const dy = y - centerY;
  const rotatedX = dx * cosine + dy * sine;
  const rotatedY = -dx * sine + dy * cosine;
  const amount = Math.max(0, 1 - (rotatedX * rotatedX) / (radiusX * radiusX) - (rotatedY * rotatedY) / (radiusY * radiusY));
  return amount * amount * (3 - 2 * amount);
}

function pushedCenter(x, y, strength) {
  const dx = x - pointer.x;
  const dy = y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const proximity = Math.max(0, 1 - distance / 1.4) * pointer.influence;
  const push = strength * proximity / Math.max(0.12, distance);
  return {
    x: x + dx * push + pointer.velocityX * proximity * 0.28,
    y: y + dy * push + pointer.velocityY * proximity * 0.28,
  };
}

function drawHalo(centerX, centerY, radius, time) {
  const driftX = Math.sin(time * 0.18) * radius * 0.045;
  const driftY = Math.cos(time * 0.15) * radius * 0.04;
  const halo = context.createRadialGradient(
    centerX + driftX,
    centerY + driftY,
    radius * 0.16,
    centerX,
    centerY,
    radius * 1.48,
  );
  halo.addColorStop(0, `rgba(255, 211, 128, ${0.12 + pointer.influence * 0.055})`);
  halo.addColorStop(0.42, `rgba(255, 174, 75, ${0.072 + pointer.influence * 0.02})`);
  halo.addColorStop(0.72, "rgba(255, 139, 68, 0.025)");
  halo.addColorStop(1, "rgba(255, 205, 154, 0)");
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);
}

function renderLightField(time) {
  const redPhase = time * Math.PI * 2 / 18;
  const orangePhase = time * Math.PI * 2 / 15 + 1.3;
  const yellowPhase = time * Math.PI * 2 / 20 + 2.1;
  const whitePhase = time * Math.PI * 2 / 16 + 0.7;
  const redCenter = pushedCenter(0.29 + Math.sin(redPhase) * 0.3, -0.34 + Math.cos(time * Math.PI * 2 / 16) * 0.24, 0.18);
  const orangeCenter = pushedCenter(Math.cos(orangePhase) * 0.34, Math.sin(time * Math.PI * 2 / 19) * 0.31, 0.2);
  const yellowCenter = pushedCenter(-0.26 + Math.sin(yellowPhase) * 0.26, 0.3 + Math.cos(time * Math.PI * 2 / 17) * 0.21, 0.16);
  const whiteCenter = pushedCenter(Math.sin(whitePhase) * 0.2, Math.cos(time * Math.PI * 2 / 20 + 1.8) * 0.17, 0.14);

  const redScale = 1 + Math.sin(redPhase * 1.17) * 0.16 + pointer.influence * 0.05;
  const orangeScale = 1 + Math.cos(orangePhase * 0.91) * 0.18 + pointer.influence * 0.07;
  const yellowScale = 1 + Math.sin(yellowPhase * 1.23) * 0.14;
  const whiteScale = 1 + Math.cos(whitePhase * 1.08) * 0.13 + pointer.influence * 0.04;
  const redAngle = redPhase * 0.42;
  const orangeAngle = -orangePhase * 0.35;
  const yellowAngle = yellowPhase * 0.3;
  const whiteAngle = -whitePhase * 0.26;
  const redCos = Math.cos(redAngle);
  const redSin = Math.sin(redAngle);
  const orangeCos = Math.cos(orangeAngle);
  const orangeSin = Math.sin(orangeAngle);
  const yellowCos = Math.cos(yellowAngle);
  const yellowSin = Math.sin(yellowAngle);
  const whiteCos = Math.cos(whiteAngle);
  const whiteSin = Math.sin(whiteAngle);

  const mouseStrength = pointer.influence * 0.16;
  const velocityX = Math.max(-0.16, Math.min(0.16, pointer.velocityX));
  const velocityY = Math.max(-0.16, Math.min(0.16, pointer.velocityY));

  for (let index = 0; index < fieldX.length; index += 1) {
    const baseX = fieldX[index];
    const baseY = fieldY[index];

    // Slow domain warping keeps every color boundary moving continuously.
    let x = baseX
      + Math.sin(baseY * 2.15 + time * 0.31) * 0.075
      + Math.cos((baseX + baseY) * 1.65 - time * 0.23) * 0.045;
    let y = baseY
      + Math.cos(baseX * 1.9 - time * 0.27) * 0.07
      + Math.sin((baseX - baseY) * 1.45 + time * 0.19) * 0.04;

    // Local domain displacement creates restrained liquid/glass refraction.
    const mouseDx = x - pointer.x;
    const mouseDy = y - pointer.y;
    const mouseDistance = mouseDx * mouseDx + mouseDy * mouseDy;
    const mouseFalloffBase = Math.max(0, 1 - mouseDistance / 0.58);
    const mouseFalloff = mouseFalloffBase * mouseFalloffBase;
    const refract = mouseStrength * mouseFalloff;
    const mouseRadius = Math.sqrt(mouseDistance) + 0.001;
    const rippleWave = Math.sin(mouseRadius * 19 - time * 4.2) * pointer.ripple * pointer.influence * mouseFalloff * 0.035;
    x += mouseDx * refract + velocityX * mouseFalloff * 0.72 - mouseDy * refract * 0.2 + mouseDx / mouseRadius * rippleWave;
    y += mouseDy * refract + velocityY * mouseFalloff * 0.72 + mouseDx * refract * 0.2 + mouseDy / mouseRadius * rippleWave;

    const red = blob(x, y, redCenter.x, redCenter.y, 0.88 * redScale, 0.64 / redScale, redCos, redSin);
    const orange = blob(x, y, orangeCenter.x, orangeCenter.y, 0.98 * orangeScale, 0.7 / orangeScale, orangeCos, orangeSin);
    const yellow = blob(x, y, yellowCenter.x, yellowCenter.y, 0.83 * yellowScale, 0.64 / yellowScale, yellowCos, yellowSin);
    const warmWhite = blob(x, y, whiteCenter.x, whiteCenter.y, 0.7 * whiteScale, 0.55 / whiteScale, whiteCos, whiteSin);
    const ambient = blob(x, y, 0, 0, 1.12, 1.02, 1, 0) * 0.3;
    const total = ambient + red + orange + yellow + warmWhite;

    const redChannel = (255 * ambient + 255 * red + 255 * orange + 255 * yellow + 255 * warmWhite) / Math.max(0.001, total);
    const greenChannel = (216 * ambient + 74 * red + 121 * orange + 201 * yellow + 248 * warmWhite) / Math.max(0.001, total);
    const blueChannel = (150 * ambient + 44 * red + 38 * orange + 88 * yellow + 220 * warmWhite) / Math.max(0.001, total);

    const organicEdge = Math.sin(baseX * 2.6 + time * 0.34) * Math.cos(baseY * 2.2 - time * 0.27) * 0.055;
    const edgePull = mouseFalloff * pointer.influence * 0.07;
    const distance = Math.hypot(x, y) + organicEdge - edgePull;
    const edgeFade = 1 - smoothstep(0.34, 1.31, distance);
    const frost = 0.965 + Math.sin(baseX * 12.7 + baseY * 9.4 + time * 0.16) * 0.018;
    const mouseLight = mouseFalloff * pointer.influence * 0.09;
    const alpha = edgeFade * (0.095 + Math.min(1, total * 0.46) * 0.46 + mouseLight) * frost;
    const pixel = index * 4;
    fieldPixels[pixel] = redChannel;
    fieldPixels[pixel + 1] = greenChannel;
    fieldPixels[pixel + 2] = blueChannel;
    fieldPixels[pixel + 3] = Math.max(0, Math.min(255, alpha * 255));
  }

  fieldContext.putImageData(fieldImage, 0, 0);
}

function drawRipples(centerX, centerY, radius, now) {
  for (let index = ripples.length - 1; index >= 0; index -= 1) {
    const ripple = ripples[index];
    const age = (now - ripple.born) / 1800;
    if (age >= 1) {
      ripples.splice(index, 1);
      continue;
    }
    const eased = 1 - Math.pow(1 - age, 3);
    const x = centerX + ripple.x * radius;
    const y = centerY + ripple.y * radius;
    context.lineWidth = 0.7 + (1 - age) * 0.6;
    context.strokeStyle = `rgba(255, 246, 218, ${(1 - age) * 0.18 * pointer.influence})`;
    context.beginPath();
    context.arc(x, y, radius * (0.04 + eased * 0.42), 0, Math.PI * 2);
    context.stroke();
  }
}

function draw(timeMilliseconds) {
  updateLightScrollTransform();

  const time = reducedMotion ? 0 : timeMilliseconds / 1000;
  const size = Math.min(width, height);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = size * 0.36;

  pointer.x += (pointer.targetX - pointer.x) * 0.075;
  pointer.y += (pointer.targetY - pointer.y) * 0.075;
  pointer.velocityX *= 0.88;
  pointer.velocityY *= 0.88;
  pointer.influence += (pointer.targetInfluence - pointer.influence) * (pointer.active ? 0.075 : 0.035);
  pointer.ripple *= pointer.active ? 0.982 : 0.95;

  context.clearRect(0, 0, width, height);
  drawHalo(centerX, centerY, radius, time);
  renderLightField(time);

  const drawSize = radius * 2.62;
  context.globalAlpha = 0.98 + pointer.influence * 0.09;
  context.drawImage(
    fieldCanvas,
    centerX - drawSize / 2,
    centerY - drawSize / 2,
    drawSize,
    drawSize,
  );
  context.globalAlpha = 1;
  drawRipples(centerX, centerY, radius, timeMilliseconds);

  requestAnimationFrame(draw);
}

const observer = new ResizeObserver(resize);
observer.observe(canvas);
resize();
updateLightScrollTransform();
requestAnimationFrame(draw);
