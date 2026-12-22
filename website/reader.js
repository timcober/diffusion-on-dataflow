"use strict";
const menu = document.getElementById("menu");
const sections = document.getElementById("sections");
const narrow = matchMedia("(max-width: 1180px)");
function openMenu(open) {
  menu.hidden = !narrow.matches;
  menu.setAttribute("aria-expanded", String(open));
  sections.hidden = narrow.matches && !open;
}
menu.onclick = () => openMenu(sections.hidden);
narrow.addEventListener("change", () => openMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !menu.hidden && !sections.hidden) {
    openMenu(false);
    menu.focus();
  }
});
openMenu(false);

const chapters = document.querySelectorAll("article section[id]");
if (chapters.length) {
  const links = document.querySelectorAll(".chapters a");
  const progress = document.querySelector("progress");
  const contents = document.getElementById("contents");
  const chapterLinks = document.getElementById("chapter-links");
  const compact = matchMedia("(max-width: 850px)");
  function showContents(expanded) {
    contents.hidden = !compact.matches;
    contents.setAttribute("aria-expanded", String(expanded));
    chapterLinks.hidden = compact.matches && !expanded;
  }
  contents.onclick = () => showContents(chapterLinks.hidden);
  compact.addEventListener("change", () => showContents(false));
  chapterLinks.addEventListener("click", event => {
    if (event.target.closest("a")) showContents(false);
  });
  showContents(false);
  function markPosition() {
    let index = 0;
    chapters.forEach((section, i) => {
      if (section.getBoundingClientRect().top < innerHeight * 0.35) index = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = chapters.length - 1;
    links.forEach((link, i) => link.setAttribute("aria-current", i === index ? "location" : "false"));
    progress.value = index + 1;
  }
  window.addEventListener("scroll", markPosition, {passive: true});
  window.addEventListener("resize", markPosition);
  markPosition();
  const mode = document.getElementById("mode");
  const notes = document.querySelectorAll("details.method");
  if (notes.length) {
    mode.hidden = false;
    function setMode(expanded) {
      mode.setAttribute("aria-pressed", String(expanded));
      mode.textContent = expanded ? "Hide method notes" : "Show method notes";
      notes.forEach(note => note.open = expanded);
      markPosition();
    }
    let expanded = false;
    try { expanded = localStorage.getItem("show-methods") === "yes"; } catch {}
    setMode(expanded);
    mode.onclick = () => {
      expanded = !expanded;
      setMode(expanded);
      try { localStorage.setItem("show-methods", expanded ? "yes" : "no"); } catch {}
    };
  }
}

// Reveal each panel once. Keep the page readable without scripts or motion.
if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrive");
      entrance.unobserve(entry.target);
    }
  });
  document.querySelectorAll("article section,.gateways,.hero,.lesson,.research").forEach(panel => entrance.observe(panel));
}
