const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const countInput = document.getElementById("count");
const glowInput = document.getElementById("glow");
const modeSelect = document.getElementById("mode");
const countLabel = document.getElementById("countLabel");
const glowLabel = document.getElementById("glowLabel");

const pointer = { x: canvas.width * 0.5, y: canvas.height * 0.5, active: false };

const state = {
  t: 0,
  seed: Math.random() * 1000,
  particles: [],
};

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function makeParticle() {
  return {
    x: rand(0, canvas.width),
    y: rand(0, canvas.height),
    vx: rand(-0.5, 0.5),
    vy: rand(-0.5, 0.5),
    life: rand(120, 420),
    hue: rand(170, 320),
    size: rand(0.8, 2.6),
  };
}

function resetParticles() {
  const count = Number(countInput.value);
  state.particles = Array.from({ length: count }, makeParticle);
  countLabel.textContent = String(count);
}

function fieldAngle(x, y, t) {
  const mode = modeSelect.value;
  const nx = x / canvas.width;
  const ny = y / canvas.height;

  if (mode === "wave") {
    return (
      Math.sin((nx + state.seed) * 11 + t * 0.7) * 1.8 +
      Math.cos((ny + state.seed) * 12 - t * 0.6) * 1.2
    );
  }

  if (mode === "pulse") {
    const cx = nx - 0.5;
    const cy = ny - 0.5;
    const r = Math.hypot(cx, cy);
    return Math.sin(r * 34 - t * 2.4) * Math.PI;
  }

  const dx = x - canvas.width / 2;
  const dy = y - canvas.height / 2;
  return Math.atan2(dy, dx) + Math.sin((dx + dy) * 0.01 + t * 0.9) * 0.5;
}

function drawBackdrop(t) {
  const g1 = ctx.createRadialGradient(
    canvas.width * 0.2,
    canvas.height * 0.15,
    30,
    canvas.width * 0.2,
    canvas.height * 0.15,
    canvas.width * 0.95
  );
  g1.addColorStop(0, `hsla(${210 + Math.sin(t * 0.5) * 25}, 90%, 58%, 0.33)`);
  g1.addColorStop(1, "rgba(5, 6, 14, 0)");

  const g2 = ctx.createRadialGradient(
    canvas.width * 0.9,
    canvas.height * 0.95,
    10,
    canvas.width * 0.9,
    canvas.height * 0.95,
    canvas.width * 0.72
  );
  g2.addColorStop(0, `hsla(${300 + Math.cos(t * 0.45) * 22}, 85%, 60%, 0.28)`);
  g2.addColorStop(1, "rgba(8, 7, 16, 0)");

  ctx.fillStyle = "rgba(4, 5, 12, 0.22)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function stepParticle(p, t) {
  const a = fieldAngle(p.x, p.y, t);

  p.vx += Math.cos(a) * 0.08;
  p.vy += Math.sin(a) * 0.08;

  if (pointer.active) {
    const dx = pointer.x - p.x;
    const dy = pointer.y - p.y;
    const d2 = dx * dx + dy * dy + 40;
    const pull = 450 / d2;
    p.vx += dx * pull * 0.012;
    p.vy += dy * pull * 0.012;
  }

  p.vx *= 0.95;
  p.vy *= 0.95;
  p.x += p.vx;
  p.y += p.vy;
  p.life -= 1;

  if (p.x < -4) p.x = canvas.width + 4;
  if (p.x > canvas.width + 4) p.x = -4;
  if (p.y < -4) p.y = canvas.height + 4;
  if (p.y > canvas.height + 4) p.y = -4;

  if (p.life <= 0) {
    Object.assign(p, makeParticle());
  }
}

function drawParticle(p) {
  const glow = Number(glowInput.value);
  const alpha = Math.min(0.95, 0.22 + glow / 140);
  ctx.fillStyle = `hsla(${p.hue}, 95%, ${58 + glow * 0.22}%, ${alpha})`;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size + glow / 100, 0, Math.PI * 2);
  ctx.fill();
}

function frame() {
  state.t += 0.016;
  drawBackdrop(state.t);

  state.particles.forEach((p) => {
    stepParticle(p, state.t);
    drawParticle(p);
  });

  requestAnimationFrame(frame);
}

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  pointer.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  pointer.active = true;
});

canvas.addEventListener("mouseleave", () => {
  pointer.active = false;
});

document.getElementById("reseed").addEventListener("click", () => {
  state.seed = Math.random() * 1000;
  resetParticles();
});

document.getElementById("burst").addEventListener("click", () => {
  for (let i = 0; i < state.particles.length; i++) {
    const p = state.particles[i];
    p.vx += rand(-2.5, 2.5);
    p.vy += rand(-2.5, 2.5);
    p.hue = rand(155, 340);
    p.life = rand(100, 420);
  }
});

countInput.addEventListener("input", () => {
  countLabel.textContent = countInput.value;
  resetParticles();
});

glowInput.addEventListener("input", () => {
  glowLabel.textContent = glowInput.value;
});

modeSelect.addEventListener("change", () => {
  state.seed = Math.random() * 1000;
});

resetParticles();
frame();
