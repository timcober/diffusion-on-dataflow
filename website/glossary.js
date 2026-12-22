"use strict";
const search = document.getElementById("term-search");
const terms = [...document.querySelectorAll("#terms dt")];
function filterTerms() {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const term of terms) {
    const definition = term.nextElementSibling;
    const match = (term.textContent + " " + definition.textContent).toLowerCase().includes(query);
    term.hidden = definition.hidden = !match;
    if (match) count++;
  }
  document.getElementById("matches").textContent = count
    ? count + " of " + terms.length + " terms"
    : "No match. Try a shorter word or clear the search.";
}
document.getElementById("lookup").hidden = false;
search.oninput = filterTerms;
filterTerms();
window.addEventListener("hashchange", () => {
  search.value = "";
  filterTerms();
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
