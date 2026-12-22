"use strict";
const sentence = document.getElementById("sentence");
const slider = document.getElementById("round");
const blockSize = document.getElementById("block-size");
const words = "A small robot learns to predict missing words.".split(" ");
const play = document.getElementById("run-rounds");
let clock;

function paint(id, labels, classes) {
  document.getElementById(id).replaceChildren(...labels.map((word, i) => {
    const cell = document.createElement("span");
    cell.className = classes[i];
    cell.textContent = classes[i] === "masked" ? "•••" : word;
    if (classes[i] === "masked") cell.setAttribute("aria-label", "Missing token");
    return cell;
  }));
}

function drawWords() {
  const size = Number(blockSize.value);
  const perBlock = Math.ceil(size / 2);
  const calls = words.length / size * perBlock;
  slider.max = Math.max(4, calls);
  const round = Number(slider.value);
  const order = words.map((_, i) => {
    const block = Math.floor(i / size);
    return block * perBlock + i % perBlock + 1;
  });
  const state = turn => turn > round ? "masked" : turn === round ? "revealed" : "";
  paint("words", words, [1, 3, 2, 4, 1, 2, 3, 4].map(state));
  paint("blocks", words, order.map(state));
  document.getElementById("number").textContent = round + " of " + slider.max;
  document.getElementById("whole-calls").textContent = Math.min(4, round) + " / 4 calls";
  document.getElementById("block-calls").textContent = Math.min(calls, round) + " / " + calls + " calls";
  document.getElementById("block-title").textContent = size === 1 ? "Left to right" : "Block diffusion";
  const visible = (Math.floor(round / perBlock) + 1) * size;
  const range = visible === 1 ? "only position 1" : "positions 1–" + visible;
  document.getElementById("context").textContent = round === calls
    ? "Both examples have finished. Compare the number of calls above."
    : "On the next call, the second decoder can see " + range + ".";
  if (round === Number(slider.max)) stopRounds();
  play.textContent = clock ? "Pause" : round === Number(slider.max) ? "Replay" : "Play";
}

function stopRounds() {
  clearInterval(clock);
  clock = undefined;
  play.textContent = "Play";
}
play.onclick = () => {
  if (clock) return stopRounds();
  if (slider.value === slider.max) slider.value = 0;
  clock = setInterval(() => { slider.stepUp(); drawWords(); }, 1100);
  drawWords();
};
slider.oninput = blockSize.onchange = () => { stopRounds(); drawWords(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && clock) stopRounds(); });
sentence.hidden = false;
drawWords();

const noise = document.getElementById("noise");
const corruption = document.getElementById("corruption");
function damage() {
  const count = Number(noise.value);
  const mask = corruption.value === "mask";
  const substitutes = "The red bird tries in find other books.".split(" ");
  const changed = [4, 1, 6, 3, 8, 5, 2, 7].map(rank => rank <= count);
  paint("damaged", words.map((word, i) => changed[i] ? substitutes[i] : word),
    changed.map(flag => flag ? (mask ? "masked" : "changed") : ""));
  document.getElementById("damage-count").textContent = count + " of 8";
}
noise.oninput = corruption.onchange = damage;
document.getElementById("corrupt").hidden = false;
damage();

const rule = document.getElementById("rule");
const queryWord = document.getElementById("query-word");
words.forEach((word, i) => queryWord.add(new Option((i + 1) + " · " + word, i)));
queryWord.value = "2";
function drawMask() {
  const size = Number(rule.value);
  const selected = Number(queryWord.value);
  const matrix = document.getElementById("matrix");
  const limit = i => (Math.floor(i / size) + 1) * size;
  matrix.replaceChildren();
  function cell(text, kind) {
    const item = document.createElement("span");
    item.textContent = text;
    item.className = kind;
    matrix.append(item);
  }
  cell("", "");
  words.forEach((_, i) => cell(i + 1, ""));
  words.forEach((word, i) => {
    const active = selected === i ? " active" : "";
    cell(word, "row-name" + active);
    words.forEach((_, j) => cell(j < limit(i) ? "●" : "–",
      (j < limit(i) ? "allowed" : "blocked") + active));
  });
  document.getElementById("visible-words").textContent =
    "“" + words[selected] + "” can read " + limit(selected) + " of 8 positions — " +
    words.slice(0, limit(selected)).join(" ");
}
rule.onchange = queryWord.onchange = drawMask;
document.getElementById("mask-demo").hidden = false;
drawMask();
