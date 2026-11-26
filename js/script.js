// ====== EDIT THESE: your WhatsApp number (country code, digits only) and email ======
const SHOP_WHATSAPP = "233244908553"; // digits only, no +
const SHOP_EMAIL = "www.mastermindseries@gmail.com";

document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu
const toggle = document.querySelector(".menu-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", false);
  }),
);

// Reveal on scroll
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Quote form: builds a message and opens WhatsApp or email
const form = document.getElementById("quote-form");
const err = document.getElementById("form-error");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const via = e.submitter ? e.submitter.dataset.via : "whatsapp";
  const f = Object.fromEntries(new FormData(form));
  if (!f.name.trim() || !f.phone.trim() || !f.service) {
    err.style.display = "block";
    return;
  }
  err.style.display = "none";

  const msg =
    `Hello Papa J Media and Publishing House, I'd like a quote.\n\n` +
    `Name: ${f.name}\nPhone: ${f.phone}\nService: ${f.service}\n` +
    `Quantity: ${f.qty || "-"}\nTimeline: ${f.deadline}\n` +
    `Details: ${f.details || "-"}`;

  if (via === "email") {
    location.href = `mailto:${SHOP_EMAIL}?subject=${encodeURIComponent("Quote request: " + f.service)}&body=${encodeURIComponent(msg)}`;
  } else {
    window.open(
      `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(msg)}`,
      "_blank",
    );
  }
});
