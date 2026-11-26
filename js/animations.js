// =========================================================
// Papa J: art & colour animations
// =========================================================
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#00a6d6", "#e6007e", "#ffd400", "#6b3cff", "#141414"];

  // ---------- Rotating word in the headline ----------
  // EDIT: the words that cycle in the hero headline
  const WORDS = ["Business Cards", "Bold Banners", "Custom Tees", "Books", "Posters", "Your Brand"];
  const WORD_COLORS = ["#e6007e", "#00a6d6", "#6b3cff", "#e6007e", "#00a6d6", "#e0a800"];
  const wordEl = document.getElementById("rotating-word");

  function setWord(text, color) {
    wordEl.innerHTML = "";
    wordEl.style.color = color;
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch === " " ? " " : ch;
      s.style.animationDelay = i * 35 + "ms";
      wordEl.appendChild(s);
    });
  }

  if (wordEl) {
    let w = 0;
    setWord(WORDS[0], WORD_COLORS[0]);
    if (!reduceMotion) {
      setInterval(() => {
        wordEl.classList.add("out");
        wordEl.querySelectorAll(".ch").forEach((c, i) => (c.style.animationDelay = i * 20 + "ms"));
        setTimeout(() => {
          wordEl.classList.remove("out");
          w = (w + 1) % WORDS.length;
          setWord(WORDS[w], WORD_COLORS[w]);
        }, 450);
      }, 2600);
    }
  }

  // ---------- Stagger reveal delays ----------
  document.querySelectorAll(".grid, .why-grid").forEach((g) =>
    [...g.children].forEach((el, i) => el.style.setProperty("--i", i % 4)),
  );

  if (reduceMotion) return;

  // ---------- Paint trail + splatter canvas in the hero ----------
  const hero = document.querySelector(".hero");
  const canvas = document.getElementById("paint-canvas");
  const ctx = canvas.getContext("2d");
  let drops = [];
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = hero.clientWidth * dpr;
    canvas.height = hero.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const rand = (a, b) => a + Math.random() * (b - a);
  let colorIndex = 0;
  let last = null;

  function addDrop(x, y, r, color, vx = 0, vy = 0) {
    drops.push({ x, y, r, color, vx, vy, life: 1, grow: rand(0.2, 0.6) });
  }

  function heroPoint(e) {
    const rect = hero.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  hero.addEventListener("pointermove", (e) => {
    const p = heroPoint(e);
    if (last) {
      const dist = Math.hypot(p.x - last.x, p.y - last.y);
      if (dist < 14) return;
    }
    last = p;
    colorIndex = (colorIndex + 0.15) % COLORS.length;
    addDrop(p.x, p.y, rand(6, 14), COLORS[Math.floor(colorIndex)]);
  });
  hero.addEventListener("pointerleave", () => (last = null));

  // Click anywhere in the hero (not on buttons) for an ink splash
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    const p = heroPoint(e);
    const color = COLORS[Math.floor(Math.random() * 4)];
    addDrop(p.x, p.y, rand(26, 40), color);
    for (let i = 0; i < 22; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(2, 9);
      addDrop(p.x, p.y, rand(3, 10), color, Math.cos(a) * s, Math.sin(a) * s);
    }
  });

  // A little welcome splash so the page feels alive straight away
  setTimeout(() => {
    const rect = hero.getBoundingClientRect();
    [[0.72, 0.3], [0.85, 0.65], [0.6, 0.75]].forEach(([fx, fy], k) =>
      setTimeout(() => {
        const color = COLORS[k];
        const x = rect.width * fx, y = rect.height * fy;
        addDrop(x, y, 30, color);
        for (let i = 0; i < 16; i++) {
          const a = rand(0, Math.PI * 2), s = rand(2, 7);
          addDrop(x, y, rand(3, 8), color, Math.cos(a) * s, Math.sin(a) * s);
        }
      }, k * 350),
    );
  }, 1200);

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "multiply";
    drops = drops.filter((d) => d.life > 0.02);
    for (const d of drops) {
      d.x += d.vx;
      d.y += d.vy;
      d.vx *= 0.88;
      d.vy = d.vy * 0.88 + 0.05; // gentle gravity, like wet ink
      d.r += d.grow;
      d.grow *= 0.96;
      d.life *= 0.975;
      ctx.globalAlpha = d.life * 0.7;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------- 3D tilt + parallax on the hero art ----------
  const stage = document.getElementById("art-stage");
  const layers = stage ? stage.querySelectorAll("[data-depth]") : [];
  const fine = window.matchMedia("(pointer: fine)").matches;

  if (stage && fine) {
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      stage.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 10}deg)`;
      layers.forEach((l) => {
        const d = parseFloat(l.dataset.depth);
        l.style.setProperty("--px", `${nx * d * 30}px`);
        l.style.setProperty("--py", `${ny * d * 30}px`);
      });
    });
    hero.addEventListener("pointerleave", () => {
      stage.style.transform = "";
      layers.forEach((l) => {
        l.style.setProperty("--px", "0px");
        l.style.setProperty("--py", "0px");
      });
    });
  }

  // ---------- Header shadow on scroll ----------
  const header = document.querySelector("header");
  window.addEventListener("scroll", () => {
    header.style.boxShadow = window.scrollY > 10 ? "0 10px 30px -20px rgba(0,0,0,.4)" : "";
  }, { passive: true });
})();
