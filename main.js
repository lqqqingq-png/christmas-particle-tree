"use strict";

// Edit these values to customize the greeting, palette, or loop length.
const GREETING = ["Merry Christmas", "To My Love"];
const COLORS = {
  backgroundTop: "#07142b",
  backgroundBottom: "#020611",
  tree: ["#e8f7ff", "#a9dcff", "#74b9ed", "#ffd884", "#ff647f", "#e58be8"],
  aurora: ["#58ffc2", "#34c8ac", "#5d8fff"],
  gold: "#ffd782",
};
const LOOP_SECONDS = 18;

const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d", { alpha: false });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const random = makeRandom(0xdecade);

let width = 0;
let height = 0;
let centerX = 0;
let treeTop = 0;
let treeBase = 0;
let treeWidth = 0;
let pixelRatio = 1;
let elapsed = 0;
let lastFrame = 0;
let frameRequest = 0;
let treeParticles = [];
let treeParticleGroups = [];
let snowflakes = [];
let stars = [];
let fireworkBursts = [];

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function performanceTier() {
  const mobile = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  if (mobile) return 700;
  if (cores <= 4 || memory <= 4) return 1500;
  if (cores >= 8 && memory >= 8) return 2400;
  return 1900;
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  pixelRatio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.25 : 1.5);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  centerX = width * 0.5;
  const compact = width < 700;
  treeTop = height * (compact ? 0.15 : 0.17);
  treeBase = height * (compact ? 0.68 : 0.73);
  treeWidth = Math.min(width * (compact ? 0.46 : 0.32), height * 0.52);
  makeSceneObjects();
  draw(reducedMotion.matches ? 9 : elapsed % LOOP_SECONDS, true);
}

function makeSceneObjects() {
  const count = performanceTier();
  treeParticles = Array.from({ length: count }, () => {
    const level = random();
    const coneRadius = level * treeWidth * 0.48;
    return {
      x: (random() * 2 - 1) * coneRadius,
      y: level,
      size: 0.8 + random() * (random() < 0.12 ? 2.2 : 1.3),
      color: chooseTreeColor(),
      orbit: random() * Math.PI * 2,
      orbitRadius: 0.36 + random() * 0.66,
      orbitArc: Math.floor(random() * 3),
    };
  });
  const groupColors = [...COLORS.tree, "#fff2cc"];
  treeParticleGroups = groupColors.map((color) => ({
    color,
    particles: treeParticles.filter((particle) => particle.color === color),
  }));

  const mobile = width < 700;
  stars = Array.from({ length: mobile ? 65 : 150 }, () => ({
    x: random() * width,
    y: random() * height * 0.78,
    radius: 0.35 + random() * 1.15,
    phase: random() * Math.PI * 2,
  }));
  snowflakes = Array.from({ length: mobile ? 42 : 105 }, () => ({
    x: random() * width,
    y: random() * height,
    radius: 0.6 + random() * 1.6,
    speed: 9 + random() * 19,
    drift: random() * Math.PI * 2,
  }));

  fireworkBursts = [
    makeFirework(centerX - treeWidth * 0.83, height * 0.43, 13.2),
    makeFirework(centerX + treeWidth * 0.83, height * 0.39, 14.15),
  ];
}

function chooseTreeColor() {
  const roll = random();
  if (roll < 0.79) return COLORS.tree[Math.floor(random() * 3)];
  if (roll < 0.86) return COLORS.tree[3];
  if (roll < 0.92) return COLORS.tree[4];
  if (roll < 0.97) return COLORS.tree[5];
  return "#fff2cc";
}

function makeFirework(x, y, start) {
  const count = width < 700 ? 42 : 76;
  return {
    x,
    y,
    start,
    particles: Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 + random() * 0.08;
      const speed = 26 + random() * (width < 700 ? 55 : 82);
      return {
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        size: 0.8 + random() * 1.5,
        delay: random() * 0.15,
      };
    }),
  };
}

function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function fadeOut(seconds, start, end) {
  return 1 - ease((seconds - start) / (end - start));
}

function draw(seconds, staticFrame = false) {
  const phase = ((seconds % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
  const outro = phase >= 17 ? fadeOut(phase, 17, 18) : 1;

  drawSky(phase, staticFrame);
  drawLandscape(phase);
  drawAurora(phase, staticFrame);
  drawStars(phase, staticFrame);
  drawSnow(phase, staticFrame);
  drawArcTrails(phase, staticFrame);
  drawTree(phase, staticFrame);
  drawFireworks(phase, outro);
  drawGreeting(phase, outro);
}

function drawSky(phase) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(0.58, "#071025");
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const auroraGlow = ease((phase - 10.8) / 1.2) * (phase >= 17 ? fadeOut(phase, 17, 18) : 1);
  const horizon = ctx.createRadialGradient(
    centerX,
    height * 0.77,
    0,
    centerX,
    height * 0.77,
    Math.max(width, height) * 0.65,
  );
  horizon.addColorStop(0, "rgba(19, 38, 72, 0.2)");
  horizon.addColorStop(1, "rgba(2, 6, 17, 0)");
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, width, height);
  if (auroraGlow > 0) {
    const glow = ctx.createRadialGradient(
      centerX,
      height * 0.73,
      0,
      centerX,
      height * 0.73,
      Math.max(width, height) * 0.58,
    );
    glow.addColorStop(0, `rgba(9, 50, 63, ${0.2 * auroraGlow})`);
    glow.addColorStop(1, "rgba(2, 6, 17, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawLandscape(phase) {
  const baseline = 0.28;
  const expanded = baseline + (1 - baseline) * ease((phase - 10.7) / 1.1);
  const reveal = baseline + (expanded - baseline) *
    (phase >= 17 ? fadeOut(phase, 17, 18) : 1);
  if (reveal <= 0) return;
  ctx.save();
  ctx.globalAlpha = reveal;

  ctx.fillStyle = "#07101d";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.79);
  ctx.quadraticCurveTo(width * 0.22, height * 0.67, width * 0.4, height * 0.79);
  ctx.quadraticCurveTo(width * 0.73, height * 0.66, width, height * 0.78);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();

  ctx.fillStyle = "#030a13";
  for (let x = -24; x < width + 40; x += Math.max(34, width / 32)) {
    const treeHeight = height * (0.055 + 0.075 * (0.5 + 0.5 * Math.sin(x * 0.09)));
    drawPine(x, height * 0.83, treeHeight, "#030a13");
  }
  ctx.restore();
}

function drawPine(x, base, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, base - size);
  ctx.lineTo(x - size * 0.3, base - size * 0.46);
  ctx.lineTo(x - size * 0.14, base - size * 0.46);
  ctx.lineTo(x - size * 0.42, base - size * 0.08);
  ctx.lineTo(x + size * 0.42, base - size * 0.08);
  ctx.lineTo(x + size * 0.14, base - size * 0.46);
  ctx.lineTo(x + size * 0.3, base - size * 0.46);
  ctx.closePath();
  ctx.fill();
}

function drawAurora(phase, staticFrame) {
  const visibility = ease((phase - 10.8) / 1.1) * (phase >= 17 ? fadeOut(phase, 17, 18) : 1);
  if (visibility <= 0) return;
  const motionTime = staticFrame ? 1 : phase;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = visibility * 0.76;
  for (let band = 0; band < 3; band++) {
    const gradient = ctx.createLinearGradient(0, height * 0.1, 0, height * 0.63);
    gradient.addColorStop(0, "rgba(43, 252, 181, 0)");
    gradient.addColorStop(0.25, "rgba(43, 252, 181, 0.025)");
    gradient.addColorStop(0.55, `${COLORS.aurora[band]}26`);
    gradient.addColorStop(0.78, `${COLORS.aurora[band]}12`);
    gradient.addColorStop(1, "rgba(63, 120, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, height * (0.19 + band * 0.035));
    ctx.bezierCurveTo(
      width * 0.22,
      height * (0.05 + band * 0.025),
      width * 0.34 + Math.sin(motionTime * 0.48 + band) * width * 0.06,
      height * 0.42,
      width * 0.55,
      height * (0.21 + band * 0.02),
    );
    ctx.bezierCurveTo(
      width * 0.77,
      height * (0.04 + band * 0.035),
      width * 0.84,
      height * 0.36,
      width,
      height * (0.14 + band * 0.02),
    );
    ctx.lineTo(width, height * (0.31 + band * 0.03));
    ctx.bezierCurveTo(
      width * 0.76,
      height * (0.47 + band * 0.035),
      width * 0.73,
      height * 0.22,
      width * 0.53,
      height * (0.34 + band * 0.02),
    );
    ctx.bezierCurveTo(
      width * 0.29,
      height * 0.53,
      width * 0.23,
      height * 0.24,
      0,
      height * (0.36 + band * 0.02),
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawStars(phase, staticFrame) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = staticFrame ? 0.75 : 0.65;
  ctx.fillStyle = "#d9edff";
  ctx.beginPath();
  for (const star of stars) {
    ctx.moveTo(star.x + star.radius, star.y);
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawSnow(phase, staticFrame) {
  const visibility = ease((phase - 10.8) / 1.2) * (phase >= 17 ? fadeOut(phase, 17, 18) : 1);
  if (visibility <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = visibility * 0.58;
  ctx.fillStyle = "#d9f2ff";
  ctx.beginPath();
  for (const flake of snowflakes) {
    const drift = staticFrame ? 0 : phase * 0.18;
    const x = (flake.x + Math.sin(flake.drift + drift) * 15 + width) % width;
    const y = staticFrame ? flake.y : (flake.y + phase * flake.speed) % height;
    ctx.moveTo(x + flake.radius, y);
    ctx.arc(x, y, flake.radius, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawArcTrails(phase, staticFrame) {
  const openingVisibility = Math.max(0, 1 - ease((phase - 1.8) / 2.4));
  const returningVisibility = ease((phase - 17) / 1);
  const visibility = Math.max(openingVisibility, returningVisibility);
  if (visibility <= 0) return;
  const motionTime = staticFrame ? 0 : phase >= 17 ? phase - 18 : phase;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = visibility * 0.68;
  for (let arc = 0; arc < 3; arc++) {
    const offset = arc * Math.PI * 0.68 + motionTime * 0.5;
    ctx.beginPath();
    for (let point = 0; point <= 90; point++) {
      const t = point / 90;
      const angle = t * Math.PI * 1.48 + offset;
      const radius = treeWidth * (0.52 + t * 0.35);
      const x = centerX + Math.cos(angle) * radius;
      const y = height * 0.47 + Math.sin(angle) * radius * 0.4 + (t - 0.5) * height * 0.17;
      if (point === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = arc === 1 ? "#83dfff" : "#b7dcff";
    ctx.lineWidth = 0.8;
    ctx.shadowColor = "#79cfff";
    ctx.shadowBlur = 12;
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.globalAlpha = visibility * 0.68;
  ctx.fillStyle = "#d7f4ff";
  ctx.beginPath();
  for (let arc = 0; arc < 3; arc++) {
    for (let dot = 0; dot < 54; dot++) {
      const t = (dot / 54 + motionTime * 0.085 + arc * 0.21) % 1;
      const angle = t * Math.PI * 1.48 + arc * Math.PI * 0.68 + motionTime * 0.5;
      const radius = treeWidth * (0.52 + t * 0.35);
      const x = centerX + Math.cos(angle) * radius;
      const y = height * 0.47 + Math.sin(angle) * radius * 0.4 + (t - 0.5) * height * 0.17;
      ctx.moveTo(x + 0.8 + (1 - t) * 1.25, y);
      ctx.arc(x, y, 0.8 + (1 - t) * 1.25, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.restore();
}

function drawTree(phase, staticFrame) {
  const restart = ease((phase - 17) / 1);
  const assemble = phase >= 17 ? 1 - restart : ease((phase - 2) / 4);
  const opacity = phase >= 17 ? 1 - 0.06 * restart : phase < 6 ? 0.94 : 1;
  const treeEffectVisibility = phase >= 17 ? 1 - restart : 1;
  if (opacity <= 0) return;

  const treeHeight = treeBase - treeTop;
  const halo = ctx.createRadialGradient(
    centerX,
    treeBase - treeHeight * 0.08,
    0,
    centerX,
    treeBase - treeHeight * 0.08,
    treeWidth * 0.9,
  );
  halo.addColorStop(
    0,
    `rgba(54, 255, 197, ${0.12 * opacity * treeEffectVisibility * ease((phase - 5) / 2)})`,
  );
  halo.addColorStop(1, "rgba(54, 255, 197, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(centerX - treeWidth, treeTop, treeWidth * 2, treeHeight + height * 0.12);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const pulse = staticFrame
    ? 0.94
    : 0.82 + 0.18 * Math.sin((phase / LOOP_SECONDS) * Math.PI * 2);
  const particleOpacity = opacity * pulse * (phase < 2 || phase >= 17 ? 0.8 : 1);
  const treeMotionTime = phase >= 17 ? phase - 18 : phase;
  for (const group of treeParticleGroups) {
    ctx.beginPath();
    for (const particle of group.particles) {
      const targetX = centerX + particle.x;
      const targetY = treeTop + particle.y * treeHeight;
      let x = targetX;
      let y = targetY;
      if (assemble < 1) {
        const arcAngle = particle.orbit + particle.orbitArc * Math.PI * 0.67 +
          (staticFrame ? 0 : treeMotionTime * (0.65 + particle.orbitArc * 0.08));
        const radius = treeWidth * particle.orbitRadius;
        const sourceX = centerX + Math.cos(arcAngle) * radius;
        const sourceY = height * 0.47 + Math.sin(arcAngle) * radius * 0.45 +
          (particle.y - 0.5) * height * 0.25;
        x = sourceX + (targetX - sourceX) * assemble;
        y = sourceY + (targetY - sourceY) * assemble;
      }
      ctx.moveTo(x + particle.size, y);
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
    }
    ctx.globalAlpha = particleOpacity * (group.color === COLORS.tree[0] ? 0.82 : 0.72);
    ctx.fillStyle = group.color;
    ctx.fill();
  }
  ctx.restore();

  if (phase >= 6) {
    drawSpiralRings(phase, staticFrame, opacity * treeEffectVisibility);
    drawTreeStar(phase, staticFrame, opacity * treeEffectVisibility);
  }
}

function drawSpiralRings(phase, staticFrame, opacity) {
  const reveal = ease((phase - 5.7) / 1.2);
  const motion = staticFrame ? 0.25 : phase * 0.42;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = reveal * opacity * 0.55;
  ctx.strokeStyle = "#a9eeff";
  ctx.lineWidth = Math.max(0.65, width * 0.00055);
  ctx.shadowColor = "#82ddff";
  ctx.shadowBlur = 9;
  ctx.beginPath();
  for (let point = 0; point <= 280; point++) {
    const t = point / 280;
    const angle = t * Math.PI * 8 + motion;
    const radius = treeWidth * (0.035 + t * 0.43);
    const x = centerX + Math.cos(angle) * radius;
    const y = treeTop + t * (treeBase - treeTop);
    if (point === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawTreeStar(phase, staticFrame, opacity) {
  const x = centerX;
  const y = treeTop - Math.max(9, height * 0.018);
  const pulse = staticFrame ? 1 : 0.87 + Math.sin(phase * 3.2) * 0.13;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = opacity * pulse;
  ctx.shadowColor = "#fff4c2";
  ctx.shadowBlur = Math.min(width, height) * 0.045;
  ctx.fillStyle = "#fff9dc";
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2.5, width * 0.0026), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 246, 205, 0.9)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - treeWidth * 0.07, y);
  ctx.lineTo(x + treeWidth * 0.07, y);
  ctx.moveTo(x, y - treeWidth * 0.07);
  ctx.lineTo(x, y + treeWidth * 0.07);
  ctx.stroke();
  ctx.restore();
}

function drawFireworks(phase, outro) {
  if (phase < 13 || phase >= 17) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const burst of fireworkBursts) {
    const age = phase - burst.start;
    if (age < 0 || age > 1.9) continue;
    const alpha = fadeOut(Math.max(0, age - 0.07), 1.05, 1.9) * outro;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(burst.x, burst.y);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 0.7;
    for (const spark of burst.particles) {
      const travel = Math.max(0, age - spark.delay);
      const damping = Math.exp(-travel * 0.72);
      const x = burst.x + spark.dx * travel * damping;
      const y = burst.y + spark.dy * travel * damping + 19 * travel * travel;
      ctx.moveTo(x + spark.size, y);
      ctx.arc(x, y, spark.size, 0, Math.PI * 2);
      if (travel > 0.12) {
        ctx.moveTo(x, y);
        ctx.lineTo(x - spark.dx * 0.045, y - spark.dy * 0.045);
      }
    }
    ctx.fill();
    ctx.globalAlpha = alpha * 0.22;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGreeting(phase, outro) {
  if (phase < 13) return;
  const reveal = ease((phase - 13) / 0.45) * outro;
  if (reveal <= 0) return;

  const firstLineStart = 13.12;
  const firstLineEnd = firstLineStart + 1.35;
  const secondLineStart = firstLineEnd + 0.24;
  const secondLineEnd = secondLineStart + 0.9;
  const firstCount = visibleCharacters(phase, firstLineStart, firstLineEnd, GREETING[0].length);
  const secondCount = visibleCharacters(phase, secondLineStart, secondLineEnd, GREETING[1].length);
  const fontSize = Math.max(21, Math.min(width * 0.034, height * 0.042, 46));
  const lineGap = fontSize * 1.35;
  const y = Math.min(height * 0.855, treeBase + height * 0.09);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = reveal;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe6b1";
  ctx.shadowColor = "#f4b85e";
  ctx.shadowBlur = 15;
  ctx.font = `italic ${fontSize}px "URW Chancery L", "Segoe Script", "Brush Script MT", cursive`;
  ctx.fillText(GREETING[0].slice(0, firstCount), centerX, y);
  ctx.font = `italic ${fontSize * 0.82}px "URW Chancery L", "Segoe Script", "Brush Script MT", cursive`;
  ctx.fillText(GREETING[1].slice(0, secondCount), centerX, y + lineGap);
  ctx.restore();
}

function visibleCharacters(phase, start, end, length) {
  return Math.max(0, Math.min(length, Math.floor(((phase - start) / (end - start)) * length)));
}

function animate(timestamp) {
  if (document.hidden || reducedMotion.matches) return;
  if (lastFrame) {
    elapsed += Math.min((timestamp - lastFrame) / 1000, 0.1);
  }
  lastFrame = timestamp;
  draw(elapsed % LOOP_SECONDS);
  frameRequest = requestAnimationFrame(animate);
}

function startAnimation() {
  cancelAnimationFrame(frameRequest);
  lastFrame = 0;
  if (reducedMotion.matches || document.hidden) {
    draw(9, true);
    return;
  }
  frameRequest = requestAnimationFrame(animate);
}

document.addEventListener("visibilitychange", startAnimation);
window.addEventListener("resize", resize, { passive: true });
reducedMotion.addEventListener("change", startAnimation);
resize();
startAnimation();
