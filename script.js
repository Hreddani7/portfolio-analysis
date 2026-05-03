// AFRISK marketing site — interactions

function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("open", !expanded);
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((item) => observer.observe(item));
}

function formatCount(target, value) {
  // 2400 → 2,400  ;  others as integers
  if (target >= 1000) return value.toLocaleString("en-US");
  return String(Math.round(value));
}

function initCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = Number(entry.target.getAttribute("data-counter")) || 0;
        const start = performance.now();
        const duration = 1100;
        const run = (time) => {
          const t = Math.min((time - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          entry.target.textContent = formatCount(target, target * eased);
          if (t < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((counter) => observer.observe(counter));
}

function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const button = item.querySelector(".faq-question");
    if (!button) return;
    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      items.forEach((other) => other.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });
}

function initScrollUX() {
  const progress = document.getElementById("scroll-progress-bar");
  const navLinks = Array.from(document.querySelectorAll(".main-nav a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((s) => s instanceof HTMLElement);

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    let activeId = "";
    sections.forEach((section) => {
      if (window.scrollY + 160 >= section.offsetTop) activeId = `#${section.id}`;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active-link", activeId !== "" && link.getAttribute("href") === activeId);
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setGauge(el, score) {
  if (!el) return;
  let color = "var(--risk-low)";
  if (score >= 75) color = "var(--risk-crit)";
  else if (score >= 60) color = "var(--signal-500)";
  else if (score >= 45) color = "var(--risk-mod)";
  el.style.setProperty("--val", String(score));
  el.style.setProperty("--color", color);
}

function drawHeroSpark() {
  const path = document.getElementById("hero-spark-path");
  const fill = document.getElementById("hero-spark-fill");
  if (!path || !fill) return;
  const W = 320, H = 36;
  const N = 48;
  const data = [];
  let v = 18;
  for (let i = 0; i < N; i++) {
    v += (Math.sin(i * 0.45) + Math.cos(i * 0.21)) * 0.6 + (Math.random() - 0.5) * 0.8;
    if (i > N - 8) v += 0.3; // recent uptick
    data.push(v);
  }
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = (i / (N - 1)) * W;
    const y = H - ((d - min) / range) * (H - 4) - 2;
    return [x, y];
  });
  const line = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  path.setAttribute("d", line);
  fill.setAttribute("d", `${line} L${W},${H} L0,${H} Z`);
}

function drawSimChart(score) {
  const canvas = document.getElementById("sim-chart");
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ratio = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 600;
  const cssH = 140;
  canvas.width = cssW * ratio;
  canvas.height = cssH * ratio;
  ctx.scale(ratio, ratio);
  const W = cssW;
  const H = cssH;
  ctx.clearRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = "rgba(229, 226, 218, 1)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (i / 4) * (H - 20) + 10;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Generate values
  const N = 60;
  const base = 30 + score * 0.55;
  const values = Array.from({ length: N }, (_, i) =>
    base + Math.sin(i * 0.35) * 6 + Math.cos(i * 0.18) * 4 + (Math.random() - 0.5) * 3 + i * 0.18
  );
  const min = 20, max = 95;

  // Area fill
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "rgba(224, 127, 26, 0.18)");
  grad.addColorStop(1, "rgba(224, 127, 26, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = (i / (N - 1)) * W;
    const y = H - ((v - min) / (max - min)) * (H - 20) - 10;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.strokeStyle = "#0F1E36";
  ctx.lineWidth = 1.6;
  values.forEach((v, i) => {
    const x = (i / (N - 1)) * W;
    const y = H - ((v - min) / (max - min)) * (H - 20) - 10;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Threshold band
  const tY = H - ((60 - min) / (max - min)) * (H - 20) - 10;
  ctx.strokeStyle = "rgba(224, 127, 26, 0.4)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, tY); ctx.lineTo(W, tY); ctx.stroke();
  ctx.setLineDash([]);

  // Last point
  const lastX = W;
  const lastY = H - ((values[values.length - 1] - min) / (max - min)) * (H - 20) - 10;
  ctx.beginPath();
  ctx.fillStyle = "#E07F1A";
  ctx.arc(lastX - 2, lastY, 3, 0, Math.PI * 2);
  ctx.fill();

  // Axis labels
  ctx.fillStyle = "#8B93A3";
  ctx.font = "10px Geist Mono, monospace";
  ctx.fillText("100", 4, 14);
  ctx.fillText("0", 4, H - 4);
  ctx.fillText("threshold · 60", W - 90, tY - 4);
}

function postureFor(score) {
  if (score >= 75) return { label: "Defensive", className: "posture-defensive" };
  if (score >= 60) return { label: "Cautious", className: "posture-cautious" };
  if (score >= 45) return { label: "Watch", className: "posture-cautious" };
  return { label: "Balanced", className: "posture-balanced" };
}

function regimeFor(score) {
  if (score >= 80) return "Systemic Crisis";
  if (score >= 65) return "USD Tightening";
  if (score >= 50) return "Sovereign Stress";
  if (score >= 30) return "Commodity Expansion";
  return "Stable Growth";
}

function initSimulator() {
  const commodity = document.getElementById("sim-commodity");
  const sovereign = document.getElementById("sim-sovereign");
  const fx = document.getElementById("sim-fx");
  const scoreEl = document.getElementById("sim-score");
  const regimeEl = document.getElementById("sim-regime");
  const postureEl = document.getElementById("sim-posture");
  const varEl = document.getElementById("sim-var");
  const cvarEl = document.getElementById("sim-cvar");
  const ddEl = document.getElementById("sim-dd");
  const gauge = document.getElementById("sim-gauge");
  if (!commodity || !sovereign || !fx) return;

  const labels = {
    commodity: document.getElementById("v-commodity"),
    sovereign: document.getElementById("v-sovereign"),
    fx: document.getElementById("v-fx")
  };

  const update = () => {
    const c = Number(commodity.value);
    const s = Number(sovereign.value);
    const f = Number(fx.value);
    const score = Math.round(c * 0.43 + s * 0.34 + f * 0.23);

    if (labels.commodity) labels.commodity.textContent = String(c);
    if (labels.sovereign) labels.sovereign.textContent = String(s);
    if (labels.fx) labels.fx.textContent = String(f);
    if (scoreEl) scoreEl.textContent = String(score);
    if (regimeEl) regimeEl.textContent = regimeFor(score);

    const p = postureFor(score);
    if (postureEl) {
      postureEl.textContent = `● Posture · ${p.label}`;
      postureEl.classList.remove("posture-cautious", "posture-defensive", "posture-balanced");
      postureEl.classList.add(p.className);
    }

    setGauge(gauge, score);

    if (varEl) varEl.textContent = `${(-1.05 - score * 0.015).toFixed(2)}%`;
    if (cvarEl) cvarEl.textContent = `${(-1.55 - score * 0.019).toFixed(2)}%`;
    if (ddEl) ddEl.textContent = `${(-24 - score * 0.39).toFixed(1)}%`;

    drawSimChart(score);
  };

  [commodity, sovereign, fx].forEach((input) => input.addEventListener("input", update));
  window.addEventListener("resize", () => {
    const sc = scoreEl ? Number(scoreEl.textContent) || 67 : 67;
    drawSimChart(sc);
  });
  update();
}

function initPlatformTabs() {
  const tabs = document.querySelectorAll(".platform-tab");
  const screens = document.querySelectorAll(".platform-screen");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      screens.forEach((s) => s.classList.remove("active"));
      tab.classList.add("active");
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add("active");
    });
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (!data.get("name") || !data.get("email") || !data.get("message")) return;
    let toast = document.querySelector(".form-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "form-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = "Briefing requested — our analyst team will reply within 48 hours.";
    toast.classList.add("show");
    form.reset();
    setTimeout(() => toast.classList.remove("show"), 4000);
  });
}

function initHeroGauge() {
  setGauge(document.getElementById("hero-gauge"), 67);
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initReveal();
  initCounters();
  initFaq();
  initScrollUX();
  initHeroGauge();
  drawHeroSpark();
  initSimulator();
  initPlatformTabs();
  initContactForm();
});
