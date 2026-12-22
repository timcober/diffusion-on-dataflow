"use strict";
{
  const topics = /* topics */ [];
  const library = document.getElementById("library");
  const find = document.getElementById("find");
  const query = document.getElementById("query");
  const savedOnly = document.getElementById("saved-only");
  const clear = document.getElementById("clear-saved");
  const results = document.getElementById("results");
  const browse = document.getElementById("browse");
  const key = "diffusion-on-dataflow.saved";
  let saved = new Set();
  let temporary = false;
  try {
    const urls = JSON.parse(localStorage.getItem(key) || "[]");
    saved = new Set(topics.filter(t => urls.includes(t.url)).map(t => t.url));
  } catch { temporary = true; }

  function store() {
    try { localStorage.setItem(key, JSON.stringify([...saved])); }
    catch { temporary = true; }
  }

  function result(topic) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = topic.url;
    link.textContent = topic.page + " · " + topic.title;
    link.onclick = () => library.close();
    const save = document.createElement("button");
    function label() {
      const active = saved.has(topic.url);
      save.textContent = active ? "Remove" : "Save";
      save.setAttribute("aria-label", save.textContent + " " + topic.title);
    }
    label();
    save.onclick = () => {
      if (saved.has(topic.url)) saved.delete(topic.url);
      else saved.add(topic.url);
      store();
      label();
      if (browse.hidden) return;
      if (savedOnly.getAttribute("aria-pressed") === "true") {
        refresh();
        savedOnly.focus();
      } else counts();
    };
    row.append(link, save);
    if (topic.page === "Glossary") {
      const description = document.createElement("p");
      description.textContent = topic.text;
      row.append(description);
    }
    return row;
  }

  function counts() {
    savedOnly.textContent = "Saved (" + saved.size + ")";
    clear.hidden = !saved.size;
    const count = results.children.length;
    document.getElementById("found").textContent =
      (count ? count + " matching " + (count === 1 ? "topic." : "topics.") : "No matches. Try another term or check the Saved filter.") +
      (temporary ? " Storage unavailable. Saves last only on this page." : " Bookmarks stay in this browser.");
  }

  function refresh() {
    const words = query.value.toLowerCase().trim().split(/\s+/);
    const only = savedOnly.getAttribute("aria-pressed") === "true";
    const matches = topics.filter(t => {
      if (only && !saved.has(t.url)) return false;
      const text = [t.page, t.title, t.text].join(" ").toLowerCase();
      return words.every(word => text.includes(word));
    });
    results.replaceChildren(...matches.map(result));
    results.scrollTop = 0;
    counts();
  }

  function show(term) {
    browse.hidden = Boolean(term);
    document.getElementById("library-title").textContent = term ? "Quick definition" : "Search the site";
    if (term) results.replaceChildren(result(term));
    else {
      query.value = "";
      savedOnly.setAttribute("aria-pressed", "false");
      refresh();
    }
    library.showModal();
    if (!term) query.focus();
  }

  find.hidden = false;
  find.onclick = () => show();
  query.oninput = refresh;
  savedOnly.onclick = () => {
    savedOnly.setAttribute("aria-pressed", savedOnly.getAttribute("aria-pressed") !== "true");
    refresh();
  };
  clear.onclick = () => {
    saved.clear();
    store();
    refresh();
    query.focus();
  };
  document.getElementById("surprise").onclick = () => {
    const lessons = topics.filter(t => t.page !== "Glossary" && !location.pathname.endsWith("/" + t.url.split("#")[0]));
    library.close();
    location.href = lessons[Math.floor(Math.random() * lessons.length)].url;
  };
  document.addEventListener("keydown", event => {
    if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey ||
        library.open || event.target.isContentEditable ||
        event.target.closest?.("input,textarea,select")) return;
    event.preventDefault();
    show();
  });
  for (const link of document.querySelectorAll('main a[href^="glossary.html#"]')) {
    const term = topics.find(t => t.url === link.getAttribute("href"));
    if (!term) continue;
    link.setAttribute("aria-haspopup", "dialog");
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(term);
    };
  }
}
