// ===== GLOBAL SETUP =====
const rootElement = document.documentElement;
const apiBase = window.location.port !== "3000" ? "http://localhost:3000" : "";
// ===== COUNTERS =====
function animateValue(el, start, end, duration) {
  let startTime = null;

  function update(currentTime) {
    if (!startTime) startTime = currentTime;
    
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const value = start + (end - start) * progress;
    
    el.textContent = Number(value).toLocaleString(undefined, {
      minimumFractionDigits: end % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: end % 1 !== 0 ? 2 : 0
    });
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = end.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

document.addEventListener("DOMContentLoaded", () => {
  const counters = document.querySelectorAll('.kpi-number');

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.value);

        if (!el.classList.contains("animated") && !isNaN(target)) {
          // Stagger effect
          setTimeout(() => {
            animateValue(el, 0, target, 1200);
          }, index * 150);
          el.classList.add("animated");
        }

        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.6
  });

  counters.forEach(el => observer.observe(el));
});

// ===== FACT TICKER =====
let factInterval = null;
let lastFactId = null;
let insightIndex = 0;
const TOTAL_DOTS = 3;

async function fetchFact() {
  try {
    const url = lastFactId
      ? `${apiBase}/api/facts/random?exclude=${lastFactId}`
      : `${apiBase}/api/facts/random`;

    const res = await fetch(url);
    const data = await res.json();
    lastFactId = data.id;
    return data.fact_text;
  } catch {
    return "Switching to renewables reduces emissions significantly.";
  }
}

function updateDots() {
  const dots = document.querySelectorAll('#insight-dots .dot');
  if (!dots.length) return;
  dots.forEach((dot, i) => {
    dot.classList.toggle('dot-active', i === insightIndex % TOTAL_DOTS);
  });
  insightIndex++;
}

async function showNextFact() {
  const box = document.getElementById("fact-box");
  if (!box) return;

  await new Promise(r => setTimeout(r, 500));
  box.textContent = await fetchFact();
  updateDots();
}

function startTicker() {
  factInterval = setInterval(showNextFact, 5000);
}

document.addEventListener("DOMContentLoaded", () => {
  showNextFact();
  startTicker();
});

// ===== CALCULATOR =====
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("calculator-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const employees = +document.getElementById("calc-employees").value || 0;
    const electricity = +document.getElementById("calc-electricity").value || 0;
    const vehicles = +document.getElementById("calc-vehicles").value || 0;
    const flights = +document.getElementById("calc-flights").value || 0;

    const total =
      employees * 2 +
      electricity * 12 * 0.005 +
      vehicles * 4.6 +
      flights * 1;

    const trees = Math.ceil(total * 5);

    document.getElementById("res-co2").textContent = total.toFixed(1) + " tons";
    document.getElementById("res-trees").textContent = trees + " trees";
    document.getElementById("res-pledge").textContent = "Plant " + trees + " Trees";

    document.getElementById("calc-results").style.display = "block";
  });
});

// ===== HERO & SCROLL ANIMATIONS =====
document.addEventListener("DOMContentLoaded", () => {
  const heroWrapper = document.querySelector('.hero-wrapper');
  const heroBg = document.querySelector('.hero-bg-image');
  const heroContent = document.querySelector('.hero-overlay-content');
  const heroTitle = document.querySelector('.hero-title');
  const heroSub = document.querySelector('.hero-sub');
  const heroBtn = document.querySelector('.hero-btn');
  const nextSection = document.querySelector('.next-section');

  if (heroWrapper && heroBg && heroContent) {
    window.addEventListener('scroll', () => {
      const rect = heroWrapper.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / window.innerHeight, 0), 1);

      // Staggered Reveal Triggers
      if (heroTitle && progress > 0.12) heroTitle.classList.add('show');
      if (heroSub && progress > 0.18) heroSub.classList.add('show');
      if (heroBtn && progress > 0.25) heroBtn.classList.add('show');

      // Background Animation
      heroBg.style.transform = `scale(${1 + progress * 0.18})`;
      heroBg.style.filter = `brightness(${0.9 + progress * 0.2}) contrast(${1 + progress * 0.1})`;
      
      // Luminosity & Glow
      const glowAmount = progress * 20;
      heroContent.style.setProperty('--text-glow', `${glowAmount}px`);
      const brightnessBoost = 1 + (progress * 0.4);
      heroContent.style.setProperty('--hero-brightness', brightnessBoost);

      // Transition to next section reveal (if applicable)
      if (nextSection && progress > 0.85) {
        nextSection.classList.add('visible');
      }

      // Text Fade-out as user scrolls through pinned area
      if (progress < 0.8) {
        if (heroTitle && heroTitle.classList.contains('show')) {
          heroContent.style.opacity = 1 - (progress * 0.5);
          heroContent.style.transform = `translateY(${progress * 40}px)`;
        } else if (!heroTitle) { // Fallback for pages without staggered title
          heroContent.style.opacity = 1 - (progress * 0.5);
        }
      } else {
        heroContent.style.opacity = 0;
      }
    });
  }

  // Initial Entry Animation
  setTimeout(() => {
    document.body.classList.add('hero-loaded');
  }, 300);
});

// ===== DASHBOARD & SECTION REVEALS =====
document.addEventListener("DOMContentLoaded", () => {
  // Reveal on Scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Counter Animation
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const targetVal = parseInt(el.getAttribute('data-target') || el.dataset.value);
        if (!isNaN(targetVal)) {
          animateValue(el, 0, targetVal, 2000);
        }
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter, .kpi-number').forEach(el => counterObserver.observe(el));
});

// ===== CALCULATOR & OTHER INTERACTION =====
// ... (rest of existing script.js logic for calculator, fact ticker etc stays)


