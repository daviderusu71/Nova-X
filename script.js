const root = document.documentElement;
const bootScreen = document.querySelector(".boot-screen");
const cursorCore = document.querySelector(".cursor-core");
const cursorAura = document.querySelector(".cursor-aura");
const progress = document.querySelector(".scroll-progress");
const backToTop = document.querySelector(".back-to-top");
const magneticItems = document.querySelectorAll(".magnetic, .neo-button, button");
const revealItems = document.querySelectorAll(".reveal");
const tiltItems = document.querySelectorAll("[data-tilt]");
const counters = document.querySelectorAll("[data-count]");

let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let aura = { x: mouse.x, y: mouse.y };
let soundEnabled = false;
let audioCtx;

window.addEventListener("load", () => {
  setTimeout(() => bootScreen.classList.add("is-complete"), 3300);
  typeHeroLine();
});

window.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  if (cursorCore) {
    cursorCore.style.left = `${mouse.x}px`;
    cursorCore.style.top = `${mouse.y}px`;
  }
  createParticle(event.clientX, event.clientY);
});

function animateCursor() {
  aura.x += (mouse.x - aura.x) * 0.16;
  aura.y += (mouse.y - aura.y) * 0.16;
  if (cursorAura) {
    cursorAura.style.left = `${aura.x}px`;
    cursorAura.style.top = `${aura.y}px`;
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

function createParticle(x, y) {
  if (window.innerWidth < 720 || Math.random() > 0.38) return;
  const dot = document.createElement("span");
  const angle = Math.random() * Math.PI * 2;
  const distance = 16 + Math.random() * 34;
  dot.className = "particle-dot";
  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
  dot.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
  dot.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 820);
}

magneticItems.forEach((item) => {
  item.addEventListener("mouseenter", () => {
    cursorAura?.classList.add("is-active");
    playTone(520, 0.035, 0.018);
  });

  item.addEventListener("mouseleave", () => {
    cursorAura?.classList.remove("is-active");
    item.style.transform = "";
  });

  item.addEventListener("mousemove", (event) => {
    const rect = item.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    item.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
  });
});

tiltItems.forEach((item) => {
  item.addEventListener("mousemove", (event) => {
    const rect = item.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    item.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) translateY(-4px)`;
  });

  item.addEventListener("mouseleave", () => {
    item.style.transform = "";
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.4 }
);

counters.forEach((counter) => counterObserver.observe(counter));

function animateCounter(element) {
  const target = Number(element.dataset.count);
  const duration = 1500;
  const start = performance.now();

  function tick(now) {
    const progressValue = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progressValue, 3);
    const value = Math.floor(target * eased);
    element.textContent = value.toLocaleString();
    if (progressValue < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const amount = max > 0 ? window.scrollY / max : 0;
  progress.style.width = `${amount * 100}%`;
  backToTop.classList.toggle("is-visible", window.scrollY > 720);
  root.style.setProperty("--scroll", amount.toFixed(4));
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  playTone(740, 0.06, 0.025);
});

document.querySelector(".sound-toggle")?.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled && !audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  playTone(soundEnabled ? 880 : 220, 0.11, 0.035);
});

function playTone(frequency, length, volume) {
  if (!soundEnabled || !audioCtx) return;
  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + length);
  oscillator.stop(audioCtx.currentTime + length);
}

function typeHeroLine() {
  const element = document.querySelector(".typing-line");
  if (!element) return;
  const text = element.dataset.typing || "";
  let index = 0;
  function type() {
    element.textContent = text.slice(0, index);
    index += 1;
    if (index <= text.length) setTimeout(type, 42);
  }
  setTimeout(type, 3600);
}

function setupStarfield() {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    stars = Array.from({ length: Math.min(240, Math.floor(window.innerWidth / 5)) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: 0.2 + Math.random() * 1.4,
      r: 0.6 + Math.random() * 2.2,
      hue: Math.random() > 0.5 ? "32, 232, 255" : "159, 77, 255",
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const mx = (mouse.x / window.innerWidth - 0.5) * 38 * window.devicePixelRatio;
    const my = (mouse.y / window.innerHeight - 0.5) * 38 * window.devicePixelRatio;

    stars.forEach((star) => {
      star.y += star.z * 0.22 * window.devicePixelRatio;
      if (star.y > canvas.height) star.y = 0;
      const x = star.x + mx * star.z;
      const y = star.y + my * star.z;
      ctx.beginPath();
      ctx.arc(x, y, star.r * window.devicePixelRatio, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${star.hue}, ${0.24 + star.z * 0.24})`;
      ctx.shadowColor = `rgba(${star.hue}, 0.8)`;
      ctx.shadowBlur = 14;
      ctx.fill();
    });

    const gradient = ctx.createRadialGradient(
      canvas.width * 0.55,
      canvas.height * 0.52,
      0,
      canvas.width * 0.55,
      canvas.height * 0.52,
      canvas.width * 0.42
    );
    gradient.addColorStop(0, "rgba(32, 232, 255, 0.16)");
    gradient.addColorStop(0.45, "rgba(159, 77, 255, 0.08)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener("resize", resize);
}

function setupNeuralCanvas() {
  const canvas = document.getElementById("neuralCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const nodes = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0018,
    vy: (Math.random() - 0.5) * 0.0018,
  }));

  function draw() {
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;

    nodes.forEach((node) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0.04 || node.x > 0.96) node.vx *= -1;
      if (node.y < 0.06 || node.y > 0.94) node.vy *= -1;
    });

    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 0.24) {
          ctx.beginPath();
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
          ctx.strokeStyle = `rgba(32, 232, 255, ${0.26 - distance})`;
          ctx.shadowColor = "rgba(32, 232, 255, 0.9)";
          ctx.shadowBlur = 8;
          ctx.stroke();
        }
      }
    }

    nodes.forEach((node, index) => {
      ctx.beginPath();
      ctx.arc(node.x * width, node.y * height, index % 5 === 0 ? 4 : 2.4, 0, Math.PI * 2);
      ctx.fillStyle = index % 3 === 0 ? "#ff3df2" : "#20e8ff";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 16;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}

function setupWaveCanvas() {
  const canvas = document.getElementById("waveCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let time = 0;

  function draw() {
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 3;

    for (let layer = 0; layer < 3; layer += 1) {
      ctx.beginPath();
      for (let x = 0; x < width; x += 8) {
        const y =
          height / 2 +
          Math.sin(x * 0.018 + time + layer) * (28 + layer * 12) +
          Math.sin(x * 0.052 + time * 1.4) * 12;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 0 ? "rgba(32, 232, 255, 0.85)" : layer === 1 ? "rgba(159, 77, 255, 0.7)" : "rgba(255, 61, 242, 0.55)";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.stroke();
    }

    time += 0.03;
    requestAnimationFrame(draw);
  }

  draw();
}

function setupAssistant() {
  const chatLog = document.getElementById("chatLog");
  const input = document.querySelector(".chat-input");
  if (!chatLog || !input) return;

  const replies = [
    "Orbital intelligence mesh is stable. No anomalies detected.",
    "I have generated three optimal futures and selected the brightest one.",
    "Command layer is live. Your next decision is already pre-rendered.",
    "Signal accepted. NOVA X is expanding the workspace.",
  ];
  let index = 0;

  input.addEventListener("click", () => {
    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.textContent = "Run future scan.";
    chatLog.appendChild(userMessage);

    const aiMessage = document.createElement("div");
    aiMessage.className = "message ai";
    aiMessage.textContent = replies[index % replies.length];
    index += 1;
    setTimeout(() => {
      chatLog.appendChild(aiMessage);
      chatLog.scrollTop = chatLog.scrollHeight;
      playTone(660, 0.06, 0.018);
    }, 420);
  });
}

document.querySelector(".terminal-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  button.textContent = "Signal Transmitted";
  playTone(990, 0.13, 0.03);
  setTimeout(() => {
    button.textContent = "Transmit Message";
    event.currentTarget.reset();
  }, 1800);
});

window.addEventListener("pointerdown", () => playTone(380, 0.035, 0.014));

setupStarfield();
setupNeuralCanvas();
setupWaveCanvas();
setupAssistant();
