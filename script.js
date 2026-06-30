const scene = document.getElementById("scene");
const lampRig = document.getElementById("lampRig");
const pullControl = document.getElementById("pullControl");
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const passwordToggle = document.getElementById("passwordToggle");
const signInButton = document.getElementById("signInButton");
const resetButton = document.getElementById("resetButton");
const themeToggle = document.getElementById("themeToggle");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const emailInput = document.getElementById("email");

const state = {
  lit: false,
  dragging: false,
  startY: 0,
  moved: false,
  pull: 0,
  angle: 0,
  velocity: 0,
  mouseX: 0,
  mouseY: 0,
  particles: [],
  lastFrame: performance.now(),
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const AUTH_EMAIL = "yogeskalmodiya@gmail.com";
const AUTH_PASSWORD = "Yogesh@123";
const PORTFOLIO_URL = "portfolio/index.html";
const THEME_KEY = "portfolio-theme";
const MAX_PULL = 58;
const TOGGLE_THRESHOLD = 34;

function setTheme(theme) {
  const activeTheme = theme === "light" ? "light" : "dark";
  document.body.dataset.theme = activeTheme;
  localStorage.setItem(THEME_KEY, activeTheme);

  const icon = themeToggle.querySelector(".theme-icon");
  const label = themeToggle.querySelector(".theme-label");
  icon.textContent = activeTheme === "light" ? "☀" : "☾";
  label.textContent = activeTheme === "light" ? "Light" : "Dark";
  themeToggle.setAttribute("aria-label", `Switch to ${activeTheme === "light" ? "dark" : "light"} theme`);
}

setTheme(localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark");

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setPull(value) {
  state.pull = clamp(value, 0, MAX_PULL);
  lampRig.style.setProperty("--pull", `${state.pull}px`);
}

function setSwing(angle) {
  const parallax = prefersReducedMotion ? 0 : state.mouseX * 1.4;
  lampRig.style.setProperty("--swing", `${angle + parallax}deg`);
}

function toggleLight(force) {
  const nextValue = typeof force === "boolean" ? force : !state.lit;
  state.lit = nextValue;
  scene.classList.toggle("is-lit", state.lit);
  pullControl.setAttribute("aria-pressed", String(state.lit));

  if (state.lit) {
    flickerLamp();
  }
}

function flickerLamp() {
  scene.classList.remove("is-flickering");
  void scene.offsetWidth;
  scene.classList.add("is-flickering");
  window.setTimeout(() => scene.classList.remove("is-flickering"), 720);
}

function onPointerDown(event) {
  state.dragging = true;
  state.startY = event.clientY;
  state.moved = false;
  pullControl.setPointerCapture?.(event.pointerId);
}

function onPointerMove(event) {
  if (!state.dragging) return;
  const distance = event.clientY - state.startY;
  if (Math.abs(distance) > 4) {
    state.moved = true;
  }
  setPull(distance);
  state.velocity += distance * 0.0008;
}

function onPointerUp(event) {
  if (!state.dragging) return;
  state.dragging = false;
  pullControl.releasePointerCapture?.(event.pointerId);

  const shouldToggle = state.pull > TOGGLE_THRESHOLD || !state.moved;

  if (shouldToggle) {
    state.velocity += state.lit ? -0.12 : 0.16;
    toggleLight();
    playSwitchClick();
  } else {
    state.velocity += state.pull * 0.003;
  }

  setPull(0);
}

function playSwitchClick() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(620, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(180, audio.currentTime + 0.045);
    gain.gain.setValueAtTime(0.04, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.06);

    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.065);
  } catch {
    // Audio is decorative; browsers may block it without affecting the page.
  }
}

function animateLamp(now) {
  const delta = Math.min((now - state.lastFrame) / 16.67, 2);
  state.lastFrame = now;

  if (!prefersReducedMotion) {
    const spring = -state.angle * 0.018;
    state.velocity += spring * delta;
    state.velocity *= Math.pow(0.955, delta);
    state.angle += state.velocity * delta;

    if (state.dragging) {
      state.angle += state.pull * 0.012;
    }

    setSwing(state.angle);
  }

  requestAnimationFrame(animateLamp);
}

function handleMouseParallax(event) {
  const x = event.clientX / window.innerWidth - 0.5;
  const y = event.clientY / window.innerHeight - 0.5;
  state.mouseX = x;
  state.mouseY = y;
  scene.style.setProperty("--mouse-x", x.toFixed(3));
  scene.style.setProperty("--mouse-y", y.toFixed(3));
}

function createParticles() {
  const count = Math.min(96, Math.floor((window.innerWidth * window.innerHeight) / 15000));
  state.particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.7 + 0.3,
    speed: Math.random() * 0.34 + 0.08,
    drift: Math.random() * 0.25 - 0.125,
    alpha: Math.random() * 0.48 + 0.16,
  }));
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  createParticles();
}

function animateParticles() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const isLightTheme = document.body.dataset.theme === "light";
  const particleColor = isLightTheme ? "37, 99, 235" : "34, 211, 238";

  for (const particle of state.particles) {
    particle.y -= particle.speed;
    particle.x += particle.drift + state.mouseX * 0.04;

    if (particle.y < -10) {
      particle.y = window.innerHeight + 10;
      particle.x = Math.random() * window.innerWidth;
    }

    ctx.beginPath();
    ctx.fillStyle = `rgba(${particleColor}, ${state.lit ? particle.alpha : particle.alpha * 0.25})`;
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(animateParticles);
}

function createRipple(event) {
  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}

function validateField(input) {
  const field = input.closest(".field");
  const isValid = input.checkValidity();
  input.classList.toggle("is-invalid", !isValid);
  field.classList.toggle("has-error", !isValid);
  return isValid;
}

function showCredentialError() {
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");

  emailError.textContent = "Check your email address.";
  passwordError.textContent = "Email or password is incorrect.";
  passwordInput.setCustomValidity("Email or password is incorrect.");

  emailInput.classList.add("is-invalid");
  emailInput.closest(".field").classList.add("has-error");
  validateField(passwordInput);

  state.velocity += 0.18;
  emailInput.focus();
}

function clearCredentialError(input) {
  if (input === emailInput) {
    document.getElementById("emailError").textContent = "Enter a valid email address.";
  }

  if (input === passwordInput) {
    input.setCustomValidity("");
    document.getElementById("passwordError").textContent = "Password must be at least 6 characters.";
  }
}

function handleSubmit(event) {
  event.preventDefault();
  const fields = [...loginForm.querySelectorAll("input[required]")];
  fields.forEach(clearCredentialError);
  const validationResults = fields.map(validateField);
  const valid = validationResults.every(Boolean);

  if (!valid) return;

  const emailMatches = emailInput.value.trim().toLowerCase() === AUTH_EMAIL;
  const passwordMatches = passwordInput.value === AUTH_PASSWORD;

  if (!emailMatches || !passwordMatches) {
    showCredentialError();
    return;
  }

  signInButton.classList.add("is-loading");
  window.location.href = PORTFOLIO_URL;
}

function resetExperience() {
  scene.classList.remove("is-success");
  signInButton.classList.remove("is-loading");
  toggleLight(true);
}

function togglePasswordVisibility() {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  passwordToggle.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
}

pullControl.addEventListener("pointerdown", onPointerDown);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("pointerup", onPointerUp);
window.addEventListener("pointercancel", onPointerUp);
window.addEventListener("mousemove", handleMouseParallax, { passive: true });
window.addEventListener("resize", resizeCanvas);

document.querySelectorAll(".ripple-button").forEach((button) => {
  button.addEventListener("click", createRipple);
});

loginForm.addEventListener("submit", handleSubmit);
loginForm.querySelectorAll("input[required]").forEach((input) => {
  input.addEventListener("blur", () => validateField(input));
  input.addEventListener("input", () => {
    clearCredentialError(input);
    input.classList.remove("is-invalid");
    input.closest(".field").classList.remove("has-error");
  });
});

passwordToggle.addEventListener("click", togglePasswordVisibility);
resetButton.addEventListener("click", resetExperience);
themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  setTheme(nextTheme);
});

resizeCanvas();
requestAnimationFrame(animateLamp);
requestAnimationFrame(animateParticles);
