// =========================================================
// Gallery: placeholders, filters and lightbox
// =========================================================
(() => {
  const items = [...document.querySelectorAll(".g-item")];
  if (!items.length) return;

  // Show colourful placeholder art when a photo hasn't been added yet
  items.forEach((fig) => {
    fig.tabIndex = 0;
    const img = fig.querySelector("img");
    if (!img) return;
    const usePlaceholder = () => {
      img.remove();
      const art = document.createElement("div");
      art.className = "g-art";
      art.innerHTML = '<span class="ph-label">Your photo here</span>';
      fig.prepend(art);
    };
    if (img.complete && img.naturalWidth === 0) usePlaceholder();
    else img.addEventListener("error", usePlaceholder, { once: true });
  });

  // Filters
  const buttons = document.querySelectorAll(".filter");
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      const f = btn.dataset.filter;
      items.forEach((it) => {
        const show = f === "all" || it.dataset.cat === f;
        it.classList.toggle("hide", !show);
        if (show) it.classList.add("in");
      });
    }),
  );

  // Lightbox
  const lb = document.getElementById("lightbox");
  const media = lb.querySelector(".lb-media");
  const caption = lb.querySelector(".lb-caption");
  let current = 0;
  let lastFocus = null;

  const visible = () => items.filter((i) => !i.classList.contains("hide"));

  function show(index) {
    const list = visible();
    current = (index + list.length) % list.length;
    const fig = list[current];
    media.innerHTML = "";
    media.removeAttribute("data-art");
    const img = fig.querySelector("img");
    if (img) {
      const big = document.createElement("img");
      big.src = img.src;
      big.alt = img.alt;
      media.appendChild(big);
    } else {
      media.dataset.art = fig.dataset.art;
      media.innerHTML = fig.querySelector(".g-art").outerHTML;
    }
    const b = fig.querySelector("figcaption b");
    const s = fig.querySelector("figcaption span");
    caption.textContent = [b && b.textContent, s && s.textContent].filter(Boolean).join(" · ");
  }

  function open(fig) {
    lastFocus = document.activeElement;
    show(visible().indexOf(fig));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  items.forEach((fig) => {
    fig.addEventListener("click", () => open(fig));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(fig);
      }
    });
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
})();
