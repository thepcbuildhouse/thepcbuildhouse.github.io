// ===== Settings: change these to your real details =====
const CONTACT_EMAIL = "thepcbuildhouse@gmail.com";
// ======================================================

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("emailText").textContent = CONTACT_EMAIL;
document.getElementById("emailLink").href = "mailto:" + CONTACT_EMAIL;

// Sticky nav border
const nav = document.querySelector(".nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

// Mobile menu
const burger = document.getElementById("burger");
const links = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  links.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}));

// Reveal on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 90 + "ms";
  io.observe(el);
});

// Count-up stat
document.querySelectorAll("[data-count]").forEach(el => {
  const target = +el.dataset.count;
  let n = 0;
  const step = () => { n = Math.min(target, n + 2); el.textContent = n; if (n < target) requestAnimationFrame(step); };
  setTimeout(step, 400);
});

// Hero PC tilts toward the mouse
const pc = document.getElementById("tiltCase");
if (pc && matchMedia("(hover: hover)").matches) {
  addEventListener("mousemove", e => {
    const x = e.clientX / innerWidth - 0.5;
    const y = e.clientY / innerHeight - 0.5;
    pc.style.transform = `rotateY(${-12 + x * 22}deg) rotateX(${8 - y * 14}deg)`;
  });
}

// Budget slider
const budget = document.getElementById("budget");
const budgetOut = document.getElementById("budgetOut");
const fmt = v => "€" + Number(v).toLocaleString("en-US") + (v >= 4000 ? "+" : "");
budget.addEventListener("input", () => (budgetOut.textContent = fmt(budget.value)));

// "Quote this build" buttons prefill the form
document.querySelectorAll("[data-build]").forEach(btn => btn.addEventListener("click", () => {
  document.getElementById("service").value = "Custom build";
  document.getElementById("details").value = `I'm interested in the ${btn.dataset.build} build.\n`;
  const price = btn.closest(".build").querySelector(".price b").textContent.replace(/[^\d]/g, "");
  budget.value = price; budgetOut.textContent = fmt(price);
}));

// Quote form -> opens an email (no server needed on GitHub Pages)
document.getElementById("quoteForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target;
  const note = document.getElementById("formNote");
  if (!f.name.value.trim()) {
    f.name.classList.add("invalid");
    note.textContent = "Please add your name.";
    f.name.focus();
    return;
  }
  f.name.classList.remove("invalid");
  const subject = `Quote request: ${f.service.value} (${fmt(f.budget.value)})`;
  const body = `Name: ${f.name.value}\nService: ${f.service.value}\nBudget: ${fmt(f.budget.value)}\n\n${f.details.value}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  note.textContent = "Opening your email app… If nothing happens, DM us on Instagram.";
});

// Back to top (and logo) scroll to the very top
document.querySelectorAll('a[href="#top"]').forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}));

// Scroll progress bar
const bar = document.getElementById("progressBar");
const setProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
};
addEventListener("scroll", setProgress, { passive: true });
addEventListener("resize", setProgress);
setProgress();

// Intro screen: shown once per visit, Enter button or Enter key opens the site
const intro = document.getElementById("intro");
const enter = () => {
  if (!intro || intro.classList.contains("leaving")) return;
  intro.classList.add("leaving");
  document.body.classList.remove("locked");
  try { sessionStorage.setItem("pcbh-entered", "1"); } catch (e) {}
  setTimeout(() => intro.remove(), 850);
};
let seen = false;
try { seen = sessionStorage.getItem("pcbh-entered") === "1"; } catch (e) {}
if (seen) { intro.remove(); document.body.classList.remove("locked"); }
else {
  document.getElementById("enterBtn").addEventListener("click", enter);
  document.getElementById("enterBtn").focus({ preventScroll: true });
  addEventListener("keydown", e => { if (e.key === "Enter" || e.key === "Escape") enter(); });
}
