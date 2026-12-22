"use strict";
const menu = document.getElementById("menu");
const sections = document.getElementById("sections");
const narrow = matchMedia("(max-width: 1070px)");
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
