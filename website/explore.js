"use strict";
const byId = id => document.getElementById(id);
const blocks = [4, 5, 5, 5, 5, 5, 5, 2];
let stage = 0;
let direction = 1;

function choose(group, change) {
  const panel = byId(group);
  panel.hidden = false;
  for (const button of panel.children) {
    button.onclick = () => {
      for (const other of panel.children) other.setAttribute("aria-pressed", other === button);
      change(button.dataset);
    };
  }
}

const rack = byId("rack");
const step = byId("step");
const lane = byId("lane");
function linkChip() {
  const params = new URLSearchParams({stage: stage + 1, lane: lane.value, flow: direction});
  byId("into-chip").href = "kernels.html?" + params + "#dataflow";
  for (const tile of rack.querySelectorAll("i")) tile.classList.remove("chosen");
  rack.children[stage].querySelectorAll("i")[lane.selectedIndex].classList.add("chosen");
}
lane.onchange = linkChip;
byId("chip-picker").hidden = false;
function select(index) {
  stage = index;
  linkChip();
  const first = 1 + blocks.slice(0, stage).reduce((a, b) => a + b, 0);
  const last = first + blocks[stage] - 1;
  const next = index + direction;
  const end = next < 0 || next >= blocks.length;
  const pass = direction === 1 ? "activations" : "gradients";
  const extra = index === 0 ? " · Embedding" : index === 7 ? " · Output head" : "";
  const result = end
    ? direction === 1 ? "The output head produces token scores for the loss."
                      : "Gradients have reached the embedding layer."
    : "Send " + pass + " to stage " + (next + 1) + ".";
  [...rack.children].forEach((el, i) => el.setAttribute("aria-pressed", i === index));
  byId("current").innerHTML = "<strong>Stage " + (index + 1) + " · Blocks " +
    first + "–" + last + extra + "</strong><br>" + result;
  step.textContent = end ? "Restart pass" : direction === 1 ? "Next stage →" : "← Previous stage";
  step.onclick = () => select(end ? (direction === 1 ? 0 : 7) : next);
}
blocks.forEach((_, i) => {
  const button = document.createElement("button");
  button.setAttribute("aria-label", "Stage " + (i + 1) + ", four chips");
  button.innerHTML = "<i></i>".repeat(4) + (i + 1);
  button.onclick = () => select(i);
  rack.append(button);
});
step.hidden = false;
choose("direction", ({flow}) => {
  direction = Number(flow);
  select(direction === 1 ? 0 : 7);
});
const initial = new URLSearchParams(location.search);
if (initial.get("flow") === "-1") byId("direction").lastElementChild.click();
if (/^[1-4]$/.test(initial.get("lane"))) lane.value = initial.get("lane");
select(/^[1-8]$/.test(initial.get("stage")) ? Number(initial.get("stage")) - 1 : 0);

function layout(packed) {
  const samples = ["AAAAA", "BBB", "CCCCCC", "DD"];
  const rows = packed ? [samples[0] + samples[1], samples[2] + samples[3]] : samples;
  const tokens = byId("tokens");
  tokens.replaceChildren();
  for (const row of rows) {
    for (const letter of row.padEnd(8, "·")) {
      const cell = document.createElement("span");
      cell.textContent = letter;
      cell.className = letter;
      tokens.append(cell);
    }
  }
  byId("count").textContent = packed
    ? "2 rows · 16 tokens · 0 padding positions. A shares with B, and C shares with D."
    : "4 rows · 16 tokens · 16 padding positions. Half of the positions are empty.";
}
choose("layout", ({packed}) => layout(packed === "yes"));
layout(false);
