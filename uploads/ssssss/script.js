function initMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");

  if (!toggle || !nav) {
    return;
  }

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
        }
      });
    },
    { threshold: 0.16 }
  );

  items.forEach((item) => observer.observe(item));
}

function initCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const target = Number(entry.target.getAttribute("data-counter")) || 0;
        const start = performance.now();
        const duration = 950;

        const run = (time) => {
          const progress = Math.min((time - start) / duration, 1);
          entry.target.textContent = String(Math.round(target * progress));
          if (progress < 1) {
            requestAnimationFrame(run);
          }
        };

        requestAnimationFrame(run);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.45 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function initPricingToggle() {
  // Single institutional tier — no toggle needed
}

function initTestimonials() {
  const cards = Array.from(document.querySelectorAll(".testimonial"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  if (!cards.length || !dots.length) {
    return;
  }

  let index = 0;
  const show = (nextIndex) => {
    index = nextIndex;
    cards.forEach((card, i) => card.classList.toggle("active", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      show(Number(dot.dataset.index || 0));
    });
  });

  setInterval(() => {
    show((index + 1) % cards.length);
  }, 4200);
}

function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) {
    return;
  }

  items.forEach((item, idx) => {
    const button = item.querySelector(".faq-question");
    if (!(button instanceof HTMLButtonElement)) {
      return;
    }

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      items.forEach((entry) => entry.classList.remove("open"));
      if (!isOpen) {
        item.classList.add("open");
      }
    });

    if (idx === 0) {
      item.classList.add("open");
    }
  });
}

function initScrollUX() {
  const progress = document.getElementById("scroll-progress-bar");
  const navLinks = Array.from(document.querySelectorAll(".main-nav a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((section) => section instanceof HTMLElement);

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) {
      progress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }

    let activeId = "";
    sections.forEach((section) => {
      if (window.scrollY + 140 >= section.offsetTop) {
        activeId = `#${section.id}`;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active-link", activeId !== "" && link.getAttribute("href") === activeId);
    });
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

function setRiskCircle(score) {
  const circle = document.getElementById("risk-circle");
  if (!circle) {
    return;
  }

  const angle = Math.round((score / 100) * 360);
  circle.style.background =
    `radial-gradient(circle at center, rgba(0, 0, 0, 0.96) 57%, transparent 58%),` +
    `conic-gradient(var(--ok) 0deg, var(--accent) ${Math.max(150, angle - 18)}deg, var(--danger) ${angle}deg, rgba(255,255,255,0.16) ${angle}deg 360deg)`;
}

function drawSimChart(score) {
  const canvas = document.getElementById("sim-chart");
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  const points = 36;
  const base = 35 + score * 0.62;
  const values = Array.from({ length: points }, (_, i) => base + Math.sin(i * 0.5) * 7 + (Math.random() * 4 - 2));

  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.strokeStyle = "rgba(200, 164, 90, 0.9)";
  ctx.lineWidth = 2;

  values.forEach((value, index) => {
    const x = (index / (points - 1)) * width;
    const y = height - ((value - 20) / 80) * height;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "rgba(200, 164, 90, 0.2)");
  gradient.addColorStop(1, "rgba(200, 164, 90, 0)");
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
}

function initSimulator() {
  const commodity = document.getElementById("sim-commodity");
  const sovereign = document.getElementById("sim-sovereign");
  const fx = document.getElementById("sim-fx");
  const scoreEl = document.getElementById("sim-score");
  const regimeEl = document.getElementById("sim-regime");
  const varEl = document.getElementById("sim-var");
  const cvarEl = document.getElementById("sim-cvar");
  const ddEl = document.getElementById("sim-dd");

  if (
    !(commodity instanceof HTMLInputElement) ||
    !(sovereign instanceof HTMLInputElement) ||
    !(fx instanceof HTMLInputElement) ||
    !scoreEl ||
    !regimeEl ||
    !varEl ||
    !cvarEl ||
    !ddEl
  ) {
    return;
  }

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

    scoreEl.textContent = String(score);
    setRiskCircle(score);

    let regime = "Stable / Low Risk";
    if (score >= 75) regime = "High Risk / Contagion";
    else if (score >= 60) regime = "Cautious / USD Tightening";
    else if (score >= 45) regime = "Watch / Sovereign Stress";
    regimeEl.textContent = regime;

    const varValue = (-1.05 - score * 0.015).toFixed(2);
    const cvarValue = (-1.55 - score * 0.019).toFixed(2);
    const ddValue = (-24 - score * 0.39).toFixed(1);

    varEl.textContent = `${varValue}%`;
    cvarEl.textContent = `${cvarValue}%`;
    ddEl.textContent = `${ddValue}%`;

    drawSimChart(score);
  };

  [commodity, sovereign, fx].forEach((input) => input.addEventListener("input", update));
  update();
}

function initTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 5;
      card.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg)";
    });
  });
}

function initMagneticButtons() {
  const buttons = document.querySelectorAll(".magnetic");
  buttons.forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.06}px, ${y * 0.1}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });

  const burst = document.getElementById("cta-burst");
  if (burst instanceof HTMLElement) {
    burst.addEventListener("click", () => {
      burst.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(0.96)" },
          { transform: "scale(1)" }
        ],
        { duration: 260, easing: "ease-out" }
      );
    });
  }
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get("name");
    const email = data.get("email");
    const message = data.get("message");

    if (!name || !email || !message) return;

    // Show toast
    let toast = document.querySelector(".form-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "form-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = "Message sent — we'll be in touch shortly.";
    toast.classList.add("show");

    form.reset();

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3500);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initReveal();
  initCounters();
  initPricingToggle();
  initTestimonials();
  initFaq();
  initScrollUX();
  initSimulator();
  initTiltCards();
  initMagneticButtons();
  initContactForm();
});
